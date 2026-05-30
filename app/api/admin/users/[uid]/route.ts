import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { updateUserSchema } from '@/schemas/user.schema'
import { FieldValue } from 'firebase-admin/firestore'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { uid } = await params

  if (uid === 'new') {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  try {
    const doc = await adminDb.collection(COLLECTIONS.USERS).doc(uid).get()
    if (!doc.exists) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ ...doc.data(), uid: doc.id })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { uid } = await params
  const isSelf = uid === admin.uid

  // Allow any authenticated admin to update others; allow self to update own profile fields.
  if (!isSelf && !['super_admin', 'admin'].includes(admin.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (uid === 'new') {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  try {
    const body = await request.json()
    const parsed = updateUserSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    // Self-updates are limited to display name and photo.
    const data = isSelf && !['super_admin', 'admin'].includes(admin.role)
      ? { displayName: parsed.data.displayName, photoURL: parsed.data.photoURL }
      : parsed.data

    const now = new Date().toISOString()
    const updates: Record<string, unknown> = { ...data, updatedAt: now }

    await adminDb.collection(COLLECTIONS.USERS).doc(uid).update(updates)

    if (data.displayName) {
      await adminAuth.updateUser(uid, { displayName: data.displayName })
    }

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          'user_updated',
      resource:        'users',
      resourceId:      uid,
      severity:        'info',
      changes:         { after: data },
    })

    const updatedDoc = await adminDb.collection(COLLECTIONS.USERS).doc(uid).get()
    const updatedUser = { uid: updatedDoc.id, ...updatedDoc.data() }

    return NextResponse.json({ success: true, user: updatedUser })
  } catch {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { uid } = await params

  if (uid === admin.uid) {
    return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 })
  }

  try {
    await adminAuth.deleteUser(uid)
    await adminDb.collection(COLLECTIONS.USERS).doc(uid).delete()

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          'user_deleted',
      resource:        'users',
      resourceId:      uid,
      severity:        'warning',
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
}
