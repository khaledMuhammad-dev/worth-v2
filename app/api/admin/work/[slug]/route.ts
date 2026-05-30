import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { workProjectSchema } from '@/schemas/work-project.schema'
import { revalidateWorkProjects } from '@/lib/revalidate'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_VIEW)
  if ('error' in auth) return auth.error
  const { slug } = await params

  try {
    const doc = await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).get()
    if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ project: { slug: doc.id, ...doc.data() } })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth
  const { slug } = await params

  try {
    const body = await request.json()
    const parsed = workProjectSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    if (parsed.data.slug !== slug) {
      return NextResponse.json({ error: 'Slug mismatch' }, { status: 400 })
    }

    const { slug: _s, ...data } = parsed.data
    await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).set({
      ...data,
      slug,
      updatedAt: new Date().toISOString(),
    }, { merge: true })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'work_project_updated', resource: 'work_projects', resourceId: slug,
      resourceTitle: data.titleEN, severity: 'info',
    })

    await revalidateWorkProjects(slug)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth
  const { slug } = await params

  try {
    await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).delete()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'work_project_deleted', resource: 'work_projects', resourceId: slug, severity: 'warning',
    })

    await revalidateWorkProjects(slug)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
