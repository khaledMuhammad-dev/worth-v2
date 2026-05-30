import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { DEFAULT_ROLE_PERMISSIONS } from '@/lib/rbac/roles'
import { ALL_PERMISSIONS } from '@/lib/rbac/permissions'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const snapshot = await adminDb.collection(COLLECTIONS.ROLES).get()

    let roles = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))

    // Seed default roles if empty
    if (roles.length === 0) {
      const batch = adminDb.batch()
      const defaultRoles = [
        { id: 'super_admin', name: 'Super Admin', permissions: ALL_PERMISSIONS, isSystem: true, updatedAt: new Date().toISOString() },
        { id: 'admin',       name: 'Admin',       permissions: DEFAULT_ROLE_PERMISSIONS.admin, isSystem: true, updatedAt: new Date().toISOString() },
        { id: 'editor',      name: 'Editor',      permissions: DEFAULT_ROLE_PERMISSIONS.editor, isSystem: false, updatedAt: new Date().toISOString() },
        { id: 'viewer',      name: 'Viewer',      permissions: DEFAULT_ROLE_PERMISSIONS.viewer, isSystem: false, updatedAt: new Date().toISOString() },
      ]
      for (const role of defaultRoles) {
        batch.set(adminDb.collection(COLLECTIONS.ROLES).doc(role.id), role)
      }
      await batch.commit()
      roles = defaultRoles
    }

    const permissions: Record<string, string[]> = {}
    for (const role of roles) {
      const r = role as unknown as { id: string; permissions: string[] }
      permissions[r.id] = r.permissions ?? []
    }

    return NextResponse.json({ roles, permissions })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { roleId, permissions } = await request.json()
    if (!roleId || !Array.isArray(permissions)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    if (roleId === 'super_admin') {
      return NextResponse.json({ error: 'Cannot modify super_admin role' }, { status: 400 })
    }

    await adminDb.collection(COLLECTIONS.ROLES).doc(roleId).update({
      permissions,
      updatedAt: new Date().toISOString(),
    })

    await logActivity({
      uid:             admin.uid,
      userDisplayName: admin.displayName,
      userEmail:       admin.email,
      userRole:        admin.role,
      action:          'role_permissions_updated',
      resource:        'roles',
      resourceId:      roleId,
      severity:        'warning',
      changes:         { after: { permissions } },
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update role' }, { status: 500 })
  }
}
