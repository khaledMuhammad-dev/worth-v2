import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'

const VALID_PAGES = ['home', 'about', 'services', 'pricing', 'work', 'contact', 'navigation', 'settings']

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ page: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { page } = await params
  if (!VALID_PAGES.includes(page)) {
    return NextResponse.json({ error: 'Invalid page' }, { status: 400 })
  }

  try {
    const doc = await adminDb.collection(COLLECTIONS.CONTENT).doc(page).get()
    return NextResponse.json(doc.data() ?? {})
  } catch {
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 })
  }
}
