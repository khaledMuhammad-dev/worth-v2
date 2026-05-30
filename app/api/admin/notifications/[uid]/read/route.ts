import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { uid } = await params

  if (admin.uid !== uid) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.NOTIFICATIONS)
      .doc(uid)
      .collection('items')
      .where('read', '==', false)
      .get()

    const batch = adminDb.batch()
    snapshot.docs.forEach(d => batch.update(d.ref, { read: true }))
    await batch.commit()

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 })
  }
}
