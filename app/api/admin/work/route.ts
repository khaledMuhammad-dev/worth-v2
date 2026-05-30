import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { workProjectSchema } from '@/schemas/work-project.schema'
import { revalidateWorkProjects } from '@/lib/revalidate'

export async function GET(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_VIEW)
  if ('error' in auth) return auth.error

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.WORK_PROJECTS)
      .orderBy('order', 'asc')
      .get()
    const projects = snapshot.docs.map((d) => ({ slug: d.id, ...d.data() }))
    return NextResponse.json({ projects })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth

  try {
    const body = await request.json()
    const parsed = workProjectSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const { slug, ...data } = parsed.data
    const existing = await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).get()
    if (existing.exists) {
      return NextResponse.json({ error: 'Project slug already exists' }, { status: 409 })
    }

    const now = new Date().toISOString()
    const count = (await adminDb.collection(COLLECTIONS.WORK_PROJECTS).count().get()).data().count

    await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).set({
      ...data,
      slug,
      order: data.order ?? count,
      createdAt: now,
      updatedAt: now,
    })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'work_project_created', resource: 'work_projects', resourceId: slug,
      resourceTitle: data.titleEN, severity: 'info',
    })

    await revalidateWorkProjects(slug)
    return NextResponse.json({ success: true, slug })
  } catch {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
