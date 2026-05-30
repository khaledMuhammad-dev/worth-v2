import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { Timestamp } from 'firebase-admin/firestore'

export async function DELETE(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    const snapshot = await adminDb
      .collection(COLLECTIONS.ACTIVITY_LOG)
      .where('createdAt', '<', Timestamp.fromDate(ninetyDaysAgo))
      .limit(500)
      .get()

    const batch = adminDb.batch()
    snapshot.docs.forEach(d => batch.delete(d.ref))
    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'activity_logs_cleared', resource: 'activity',
      severity: 'warning',
      changes: { after: { deletedCount: snapshot.size } },
    })

    return NextResponse.json({ success: true, deleted: snapshot.size })
  } catch {
    return NextResponse.json({ error: 'Failed to clear logs' }, { status: 500 })
  }
}
