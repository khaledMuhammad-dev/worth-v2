import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { teamMemberSchema } from '@/schemas/team.schema'
import { revalidateTeam } from '@/lib/revalidate'

export async function GET(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_VIEW)
  if ('error' in auth) return auth.error

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.TEAM)
      .orderBy('order', 'asc')
      .get()
    const members = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ members })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch team' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth

  try {
    const body = await request.json()
    const parsed = teamMemberSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const now = new Date().toISOString()
    const count = (await adminDb.collection(COLLECTIONS.TEAM).count().get()).data().count

    const data = {
      ...parsed.data,
      order: parsed.data.order ?? count,
      createdAt: now,
      updatedAt: now,
    }

    const ref = await adminDb.collection(COLLECTIONS.TEAM).add(data)

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'team_member_created', resource: 'team', resourceId: ref.id,
      resourceTitle: parsed.data.nameEN, severity: 'info',
    })

    revalidateTeam()
    return NextResponse.json({ success: true, id: ref.id })
  } catch {
    return NextResponse.json({ error: 'Failed to create team member' }, { status: 500 })
  }
}
