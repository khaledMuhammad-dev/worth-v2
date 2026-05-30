import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { revalidateContent } from '@/lib/revalidate'

const VALID_PAGES = ['home', 'about', 'services', 'pricing', 'work', 'contact', 'navigation', 'settings']

export async function POST(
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
    const body = await request.json()
    const sanitized = sanitizeObject(body)

    const data = {
      ...sanitized,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.uid,
    }

    await adminDb.collection(COLLECTIONS.CONTENT).doc(page).set(data, { merge: true })

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          'content_saved',
      resource:        `content/${page}`,
      severity:        'info',
    })

    await revalidateContent(page)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save content' }, { status: 500 })
  }
}
