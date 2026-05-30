import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { blogSchema } from '@/schemas/blog.schema'
import { revalidateBlogIndex, revalidateBlogPost } from '@/lib/revalidate'
import { FieldValue } from 'firebase-admin/firestore'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = request.nextUrl
  const page     = Number(searchParams.get('page') ?? 1)
  const pageSize = Number(searchParams.get('pageSize') ?? 10)
  const status   = searchParams.get('status')
  const search   = searchParams.get('search')
  const sort     = searchParams.get('sort')

  try {
    let query = adminDb.collection(COLLECTIONS.BLOG_META).orderBy('createdAt', 'desc')
    if (status) query = query.where('status', '==', status) as typeof query

    const snapshot = await query.get()
    let posts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))

    if (search) {
      const s = search.toLowerCase()
      posts = posts.filter((p: Record<string, unknown>) =>
        (p.titleEN as string)?.toLowerCase().includes(s) ||
        (p.titleAR as string)?.toLowerCase().includes(s) ||
        (p.slug as string)?.toLowerCase().includes(s)
      )
    }

    if (sort) {
      const [field, dir] = sort.split(':')
      const desc = dir === 'desc'
      posts = [...posts].sort((a, b) => {
        const av = (a as Record<string, unknown>)[field] ?? ''
        const bv = (b as Record<string, unknown>)[field] ?? ''
        const cmp = String(av).localeCompare(String(bv))
        return desc ? -cmp : cmp
      })
    }

    const totalCount = posts.length
    const pageCount  = Math.ceil(totalCount / pageSize)
    const paginated  = posts.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({ posts: paginated, totalCount, pageCount })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { content, ...meta } = body
    const sanitizedMeta = sanitizeObject(meta)

    const parsed = blogSchema.safeParse(sanitizedMeta)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const now = new Date().toISOString()
    const slug = parsed.data.slug

    // Check slug uniqueness
    const existing = await adminDb.collection(COLLECTIONS.BLOG_META).doc(slug).get()
    if (existing.exists) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
    }

    const metaData = {
      ...parsed.data,
      id:        slug,
      createdAt: now,
      updatedAt: now,
      createdBy: admin.uid,
      wordCount: content ? content.split(/\s+/).length : 0,
    }

    const batch = adminDb.batch()
    batch.set(adminDb.collection(COLLECTIONS.BLOG_META).doc(slug), metaData)
    if (content) {
      batch.set(adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug), {
        content,
        updatedAt: now,
      })
    }
    await batch.commit()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'blog_post_created', resource: 'blog', resourceId: slug, resourceTitle: parsed.data.titleEN,
      severity: 'info',
    })

    revalidateBlogPost(slug)

    return NextResponse.json({ success: true, slug })
  } catch {
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}
