import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { createUserSchema } from '@/schemas/user.schema'
import type { AdminUser } from '@/lib/rbac/types'
import { sendPasswordResetEmail } from '@/lib/firebase/send-password-reset-email'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = request.nextUrl
  const page     = Number(searchParams.get('page') ?? 1)
  const pageSize = Number(searchParams.get('pageSize') ?? 25)
  const role     = searchParams.get('role')
  const search   = searchParams.get('search')
  const sort     = searchParams.get('sort') // format: "field:asc" or "field:desc"

  try {
    let query = adminDb.collection(COLLECTIONS.USERS).orderBy('createdAt', 'desc')
    if (role) query = query.where('role', '==', role) as typeof query

    const snapshot = await query.get()
    let users = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as unknown as AdminUser[]

    if (search) {
      const s = search.toLowerCase()
      users = users.filter(u =>
        u.displayName?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s)
      )
    }

    users = users.filter(u => u.uid !== admin.uid)

    if (sort) {
      const [field, dir] = sort.split(':')
      const desc = dir === 'desc'
      users = [...users].sort((a, b) => {
        const av = (a as unknown as Record<string, unknown>)[field] ?? ''
        const bv = (b as unknown as Record<string, unknown>)[field] ?? ''
        const cmp = String(av).localeCompare(String(bv))
        return desc ? -cmp : cmp
      })
    }

    const totalCount = users.length
    const pageCount  = Math.ceil(totalCount / pageSize)
    const paginated  = users.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({ users: paginated, totalCount, pageCount })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!admin.role || !['super_admin', 'admin'].includes(admin.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const parsed = createUserSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const { email, displayName, role, isActive, photoURL } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    let firebaseUser
    let isExisting = false

    try {
      firebaseUser = await adminAuth.createUser({
        email:       normalizedEmail,
        displayName,
        emailVerified: false,
      })
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code
      if (code === 'auth/email-already-exists') {
        firebaseUser = await adminAuth.getUserByEmail(normalizedEmail)
        isExisting = true
        await adminAuth.updateUser(firebaseUser.uid, { displayName })
      } else {
        throw err
      }
    }

    const now = new Date().toISOString()
    const userRef = adminDb.collection(COLLECTIONS.USERS).doc(firebaseUser.uid)
    const existingDoc = await userRef.get()

    const userData: AdminUser = {
      uid:         firebaseUser.uid,
      email:       normalizedEmail,
      displayName,
      role,
      isActive,
      photoURL:    photoURL ?? '',
      createdAt:   existingDoc.exists ? (existingDoc.data()?.createdAt as string) ?? now : now,
      updatedAt:   now,
    }

    if (existingDoc.exists) {
      await userRef.update({
        displayName,
        role,
        isActive,
        photoURL:  photoURL ?? '',
        updatedAt: now,
      })
    } else {
      await userRef.set(userData)
    }

    await sendPasswordResetEmail(normalizedEmail)

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          isExisting ? 'user_invite_resent' : 'user_created',
      resource:        'users',
      resourceId:      firebaseUser.uid,
      resourceTitle:   displayName,
      severity:        'info',
    })

    return NextResponse.json({
      success:           true,
      user:              userData,
      passwordResetSent: true,
      isExisting,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create user'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
