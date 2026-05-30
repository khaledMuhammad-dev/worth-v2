import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function GET(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.NOTIFICATIONS)
      .doc(user.uid)
      .collection('items')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get()

    const items = snapshot.docs.map((d) => {
      const data = d.data()
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? data.createdAt,
      } as { read?: boolean; createdAt: string; id: string }
    })
    const unreadCount = items.filter((n) => !n.read).length

    return NextResponse.json({ items, unreadCount })
  } catch {
    return NextResponse.json({ items: [], unreadCount: 0 })
  }
}

export async function PUT(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const notificationIds = body.notificationIds as string[] | undefined

  const ref = adminDb
    .collection(COLLECTIONS.NOTIFICATIONS)
    .doc(user.uid)
    .collection('items')

  if (notificationIds?.length) {
    await Promise.all(notificationIds.map((id) => ref.doc(id).update({ read: true })))
  } else {
    const unread = await ref.where('read', '==', false).get()
    await Promise.all(unread.docs.map((d) => d.ref.update({ read: true })))
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { notificationId } = await request.json()
  if (!notificationId) {
    return NextResponse.json({ error: 'notificationId required' }, { status: 400 })
  }

  await adminDb
    .collection(COLLECTIONS.NOTIFICATIONS)
    .doc(user.uid)
    .collection('items')
    .doc(notificationId)
    .delete()

  return NextResponse.json({ success: true })
}
