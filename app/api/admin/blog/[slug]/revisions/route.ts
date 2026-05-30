import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await params

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.BLOG_REVISIONS)
      .doc(slug)
      .collection('versions')
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get()

    const revisions = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ revisions })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch revisions' }, { status: 500 })
  }
}
