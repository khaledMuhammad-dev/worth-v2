import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function POST(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { token } = await request.json()
  if (!token || typeof token !== 'string') {
    return NextResponse.json({ error: 'Token required' }, { status: 400 })
  }

  const userAgent = request.headers.get('user-agent') ?? ''

  const existing = await adminDb
    .collection(COLLECTIONS.FCM_TOKENS)
    .where('token', '==', token)
    .limit(1)
    .get()

  if (!existing.empty) {
    await existing.docs[0].ref.update({
      uid:        user.uid,
      isActive:   true,
      lastUsedAt: new Date().toISOString(),
    })
    return NextResponse.json({ success: true, updated: true })
  }

  const docRef = adminDb.collection(COLLECTIONS.FCM_TOKENS).doc()
  await docRef.set({
    id:         docRef.id,
    uid:        user.uid,
    token,
    userAgent,
    isActive:   true,
    createdAt:  new Date().toISOString(),
    lastUsedAt: new Date().toISOString(),
  })

  return NextResponse.json({ success: true, created: true })
}

export async function DELETE(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { token } = await request.json()
  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 400 })

  const snapshot = await adminDb
    .collection(COLLECTIONS.FCM_TOKENS)
    .where('token', '==', token)
    .where('uid', '==', user.uid)
    .get()

  await Promise.all(
    snapshot.docs.map((d) =>
      d.ref.update({
        isActive:      false,
        invalidatedAt: new Date().toISOString(),
      })
    )
  )

  return NextResponse.json({ success: true })
}
