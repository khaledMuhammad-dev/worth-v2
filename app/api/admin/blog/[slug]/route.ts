import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { blogSchema } from '@/schemas/blog.schema'
import { revalidateBlogIndex, revalidateBlogPost } from '@/lib/revalidate'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await params

  try {
    const [metaDoc, postDoc] = await Promise.all([
      adminDb.collection(COLLECTIONS.BLOG_META).doc(slug).get(),
      adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug).get(),
    ])
    if (!metaDoc.exists) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    return NextResponse.json({
      ...metaDoc.data(),
      content: postDoc.data()?.content ?? '',
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await params

  try {
    const body = await request.json()
    const { content, ...meta } = body
    const sanitizedMeta = sanitizeObject(meta)

    const parsed = blogSchema.safeParse(sanitizedMeta)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const now = new Date().toISOString()

    // Save revision
    const currentDoc = await adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug).get()
    if (currentDoc.exists) {
      const revSnapshot = await adminDb
        .collection(COLLECTIONS.BLOG_REVISIONS)
        .doc(slug)
        .collection('versions')
        .orderBy('createdAt', 'desc')
        .limit(10)
        .get()

      const revisionRef = adminDb
        .collection(COLLECTIONS.BLOG_REVISIONS)
        .doc(slug)
        .collection('versions')
        .doc(now)

      await revisionRef.set({
        content: currentDoc.data()?.content,
        createdAt: now,
        author: admin.displayName,
        authorId: admin.uid,
      })

      // Keep only last 10
      if (revSnapshot.size >= 10) {
        const oldest = revSnapshot.docs[revSnapshot.size - 1]
        await oldest.ref.delete()
      }
    }

    const batch = adminDb.batch()
    batch.set(
      adminDb.collection(COLLECTIONS.BLOG_META).doc(slug),
      { ...parsed.data, updatedAt: now, updatedBy: admin.uid, wordCount: content ? content.split(/\s+/).length : 0 },
      { merge: true }
    )
    if (content !== undefined) {
      batch.set(adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug), { content, updatedAt: now })
    }
    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'blog_post_updated', resource: 'blog', resourceId: slug, resourceTitle: parsed.data.titleEN,
      severity: 'info',
    })

    revalidateBlogPost(slug)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await params

  try {
    const batch = adminDb.batch()
    batch.delete(adminDb.collection(COLLECTIONS.BLOG_META).doc(slug))
    batch.delete(adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug))
    batch.delete(adminDb.collection(COLLECTIONS.BLOG_DRAFTS).doc(slug))
    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'blog_post_deleted', resource: 'blog', resourceId: slug,
      severity: 'warning',
    })

    revalidateBlogPost(slug)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 })
  }
}
