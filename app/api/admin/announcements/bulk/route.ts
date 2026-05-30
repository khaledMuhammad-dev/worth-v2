import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { revalidateAnnouncements } from '@/lib/revalidate'

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { ids, action } = await request.json()
    if (!Array.isArray(ids) || !action) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const batch = adminDb.batch()
    const now = new Date().toISOString()

    for (const id of ids) {
      const ref = adminDb.collection(COLLECTIONS.ANNOUNCEMENTS).doc(id)
      if (action === 'delete') {
        batch.delete(ref)
      } else if (action === 'activate') {
        batch.update(ref, { isActive: true, updatedAt: now })
      } else if (action === 'deactivate') {
        batch.update(ref, { isActive: false, updatedAt: now })
      }
    }

    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: `bulk_${action}_announcements`, resource: 'announcements',
      severity: action === 'delete' ? 'warning' : 'info',
    })

    revalidateAnnouncements()

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Bulk action failed' }, { status: 500 })
  }
}
