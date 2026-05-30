import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  try {
    const doc = await adminDb.collection(COLLECTIONS.MEDIA_LIBRARY).doc(id).get()
    if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const data = doc.data()
    if (data?.usedIn?.length > 0) {
      return NextResponse.json({ error: 'Media is still referenced' }, { status: 409 })
    }

    await adminDb.collection(COLLECTIONS.MEDIA_LIBRARY).doc(id).delete()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 })
  }
}
