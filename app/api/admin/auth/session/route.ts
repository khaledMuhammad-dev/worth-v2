import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { createSessionCookie, revokeSessionCookie, getSessionUser } from '@/lib/auth/session'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import type { AdminUser } from '@/lib/rbac/types'

const loginAttempts = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = loginAttempts.get(ip)
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 })
    return true
  }
  if (entry.count >= 5) return false
  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }

  try {
    const { idToken } = await request.json()
    if (!idToken) return NextResponse.json({ error: 'Missing token' }, { status: 400 })

    const decoded = await adminAuth.verifyIdToken(idToken)

    const userDoc = await adminDb.collection(COLLECTIONS.USERS).doc(decoded.uid).get()
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = userDoc.data() as AdminUser
    if (!user.isActive) {
      return NextResponse.json({ error: 'Account disabled' }, { status: 401 })
    }

    await createSessionCookie(idToken)

    await adminDb.collection(COLLECTIONS.USERS).doc(decoded.uid).update({
      lastLoginAt: new Date().toISOString(),
    })

    await logActivity({
      uid:             user.uid,
      userDisplayName: user.displayName,
      userEmail:       user.email,
      userPhotoURL:    user.photoURL ?? '',
      userRole:        user.role,
      action:          'login',
      resource:        'auth',
      severity:        'info',
      ipAddress:       ip,
    })

    return NextResponse.json({
      success: true,
      user: {
        uid:         user.uid,
        email:       user.email,
        displayName: user.displayName,
        role:        user.role,
      },
    })
  } catch (err: unknown) {
    // Log in dev so the cause is visible in the terminal
    if (process.env.NODE_ENV !== 'production') {
      console.error('[auth/session POST]', err instanceof Error ? err.message : err)
    }
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser()
    if (sessionUser) {
      const userDoc = await adminDb.collection(COLLECTIONS.USERS).doc(sessionUser.uid).get()
      const user = userDoc.data() as AdminUser | undefined
      if (user) {
        await logActivity({
          uid:             user.uid,
          userDisplayName: user.displayName,
          userEmail:       user.email,
          userPhotoURL:    user.photoURL ?? '',
          userRole:        user.role,
          action:          'logout',
          resource:        'auth',
          severity:        'info',
        })
      }
      await adminDb.collection(COLLECTIONS.PRESENCE).doc(sessionUser.uid).delete()
    }
    await revokeSessionCookie()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: true })
  }
}
