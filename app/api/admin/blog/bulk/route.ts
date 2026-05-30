import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { revalidateBlogBulk } from '@/lib/revalidate'

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { slugs, action, publishedAt } = await request.json()
    if (!Array.isArray(slugs) || !action) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const now = new Date().toISOString()
    const batch = adminDb.batch()

    for (const slug of slugs) {
      const ref = adminDb.collection(COLLECTIONS.BLOG_META).doc(slug)
      if (action === 'delete') {
        batch.delete(ref)
        batch.delete(adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug))
      } else if (action === 'publish') {
        batch.update(ref, { status: 'published', publishedAt: now, updatedAt: now })
      } else if (action === 'unpublish') {
        batch.update(ref, { status: 'draft', updatedAt: now })
      } else if (action === 'schedule' && publishedAt) {
        batch.update(ref, { status: 'scheduled', publishedAt, updatedAt: now })
      }
    }

    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: `bulk_${action}_blog`, resource: 'blog',
      severity: action === 'delete' ? 'warning' : 'info',
      changes: { after: { slugs, action } },
    })

    await revalidateBlogBulk(slugs)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Bulk action failed' }, { status: 500 })
  }
}
