import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const snapshot = await adminDb.collection(COLLECTIONS.MEDIA_LIBRARY).orderBy('createdAt', 'desc').get()
    const media = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ media })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch media' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { url, label, type } = await request.json()
    if (!url || !label) return NextResponse.json({ error: 'URL and label required' }, { status: 400 })

    const data = {
      url,
      label: label.slice(0, 100),
      type: type ?? 'image',
      usedIn: [],
      createdAt: new Date().toISOString(),
      addedBy: admin.uid,
    }

    const ref = await adminDb.collection(COLLECTIONS.MEDIA_LIBRARY).add(data)
    return NextResponse.json({ success: true, id: ref.id })
  } catch {
    return NextResponse.json({ error: 'Failed to add media' }, { status: 500 })
  }
}
