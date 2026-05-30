import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { teamMemberSchema } from '@/schemas/team.schema'
import { revalidateTeam } from '@/lib/revalidate'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth
  const { id } = await params

  try {
    const body = await request.json()
    const parsed = teamMemberSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    await adminDb.collection(COLLECTIONS.TEAM).doc(id).set({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    }, { merge: true })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'team_member_updated', resource: 'team', resourceId: id,
      resourceTitle: parsed.data.nameEN, severity: 'info',
    })

    revalidateTeam()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update team member' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth
  const { id } = await params

  try {
    await adminDb.collection(COLLECTIONS.TEAM).doc(id).delete()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'team_member_deleted', resource: 'team', resourceId: id, severity: 'warning',
    })

    revalidateTeam()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete team member' }, { status: 500 })
  }
}
