import 'server-only'
import { type NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/auth/verify'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { DEFAULT_ROLE_PERMISSIONS } from '@/lib/rbac/roles'
import { hasPermission } from '@/lib/rbac/has-permission'
import type { PermissionKey } from '@/lib/rbac/permissions'
import type { AdminUser } from '@/lib/rbac/types'

async function getRolePermissions(): Promise<Record<string, string[]>> {
  const snapshot = await adminDb.collection(COLLECTIONS.ROLES).get()
  if (snapshot.empty) return DEFAULT_ROLE_PERMISSIONS as Record<string, string[]>

  const perms: Record<string, string[]> = {}
  for (const doc of snapshot.docs) {
    perms[doc.id] = (doc.data().permissions as string[]) ?? []
  }
  return perms
}

export async function requirePermission(
  request: NextRequest,
  permission: PermissionKey
): Promise<{ admin: AdminUser } | { error: NextResponse }> {
  const admin = await verifyAdminSession(request)
  if (!admin) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const rolePermissions = await getRolePermissions()
  if (!hasPermission(admin, permission, rolePermissions)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { admin }
}
