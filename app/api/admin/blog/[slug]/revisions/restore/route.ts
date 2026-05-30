import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { revalidateBlogPost } from '@/lib/revalidate'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await params

  try {
    const { revisionTimestamp } = await request.json()

    const revDoc = await adminDb
      .collection(COLLECTIONS.BLOG_REVISIONS)
      .doc(slug)
      .collection('versions')
      .doc(revisionTimestamp)
      .get()

    if (!revDoc.exists) {
      return NextResponse.json({ error: 'Revision not found' }, { status: 404 })
    }

    const now = new Date().toISOString()
    const revContent = revDoc.data()?.content

    // Save current as new revision, then restore
    const currentDoc = await adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug).get()
    if (currentDoc.exists) {
      await adminDb
        .collection(COLLECTIONS.BLOG_REVISIONS)
        .doc(slug)
        .collection('versions')
        .doc(now)
        .set({
          content: currentDoc.data()?.content,
          createdAt: now,
          author: admin.displayName,
          authorId: admin.uid,
          note: `Before restoring ${revisionTimestamp}`,
        })
    }

    await adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug).update({
      content: revContent,
      updatedAt: now,
    })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'blog_revision_restored', resource: 'blog', resourceId: slug,
      severity: 'warning',
      changes: { after: { restoredFrom: revisionTimestamp } },
    })

    revalidateBlogPost(slug)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to restore revision' }, { status: 500 })
  }
}
