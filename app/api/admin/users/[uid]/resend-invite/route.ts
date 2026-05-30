import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sendPasswordResetEmail } from '@/lib/firebase/send-password-reset-email'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!['super_admin', 'admin'].includes(admin.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { uid } = await params

  if (uid === 'new') {
    return NextResponse.json({ error: 'Invalid user' }, { status: 400 })
  }

  try {
    const doc = await adminDb.collection(COLLECTIONS.USERS).doc(uid).get()
    if (!doc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const userData = doc.data()!
    const email = userData.email as string

    if (!email) {
      return NextResponse.json({ error: 'User has no email' }, { status: 400 })
    }

    // Ensure Firebase Auth record exists
    try {
      await adminAuth.getUser(uid)
    } catch {
      await adminAuth.createUser({
        uid,
        email,
        displayName: (userData.displayName as string) ?? undefined,
        emailVerified: false,
      })
    }

    await sendPasswordResetEmail(email)

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          'user_invite_resent',
      resource:        'users',
      resourceId:      uid,
      resourceTitle:   userData.displayName as string,
      severity:        'info',
    })

    return NextResponse.json({ success: true, passwordResetSent: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to send invite email'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
