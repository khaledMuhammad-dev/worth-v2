import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!['super_admin', 'admin'].includes(admin.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { uids, action } = await request.json()
    if (!Array.isArray(uids) || !action) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const batch = adminDb.batch()

    for (const uid of uids) {
      if (uid === admin.uid) continue
      const ref = adminDb.collection(COLLECTIONS.USERS).doc(uid)

      if (action === 'delete') {
        try { await adminAuth.deleteUser(uid) } catch {}
        batch.delete(ref)
      } else if (action === 'activate') {
        batch.update(ref, { isActive: true, updatedAt: new Date().toISOString() })
      } else if (action === 'deactivate') {
        batch.update(ref, { isActive: false, updatedAt: new Date().toISOString() })
      }
    }

    await batch.commit()

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          `bulk_${action}_users`,
      resource:        'users',
      severity:        action === 'delete' ? 'warning' : 'info',
      changes:         { after: { uids, action } },
    })

    return NextResponse.json({ success: true, affected: uids.length })
  } catch {
    return NextResponse.json({ error: 'Bulk action failed' }, { status: 500 })
  }
}
