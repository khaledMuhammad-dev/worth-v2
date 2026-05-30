/**
 * One-time bootstrap endpoint to create the first super_admin user.
 * Only works when:
 *   1. NODE_ENV !== 'production'  — OR —  ?force=1 header is set
 *   2. The Firestore `users` collection has zero documents
 *
 * Usage (dev):
 *   curl -X POST http://localhost:3000/api/admin/auth/bootstrap \
 *     -H 'Content-Type: application/json' \
 *     -d '{"uid":"<uid>","email":"<email>","displayName":"<name>"}'
 *
 * After running once, this endpoint rejects all further calls.
 */
import { type NextRequest, NextResponse } from 'next/server'
import { adminDb, adminAuth } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import type { AdminUser } from '@/lib/rbac/types'

export async function POST(request: NextRequest) {
  // Block in production unless forced (for emergency recovery)
  const force = request.headers.get('x-bootstrap-force') === '1'
  if (process.env.NODE_ENV === 'production' && !force) {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  try {
    // Only allow if zero admin users exist
    const snapshot = await adminDb.collection(COLLECTIONS.USERS).limit(1).get()
    if (!snapshot.empty) {
      return NextResponse.json(
        { error: 'Bootstrap already done — admin users exist' },
        { status: 409 }
      )
    }

    const { uid, email, displayName } = await request.json()
    if (!uid || !email) {
      return NextResponse.json({ error: 'uid and email are required' }, { status: 400 })
    }

    const now = new Date().toISOString()
    const user: AdminUser = {
      uid,
      email,
      displayName: displayName ?? email.split('@')[0],
      role:       'super_admin',
      isActive:   true,
      createdAt:  now,
      updatedAt:  now,
    }

    await adminDb.collection(COLLECTIONS.USERS).doc(uid).set(user)

    // Seed default roles while we're here
    const rolesSnapshot = await adminDb.collection(COLLECTIONS.ROLES).limit(1).get()
    if (rolesSnapshot.empty) {
      const { DEFAULT_ROLE_PERMISSIONS } = await import('@/lib/rbac/roles')
      const { ALL_PERMISSIONS } = await import('@/lib/rbac/permissions')
      const batch = adminDb.batch()
      const roles = [
        { id: 'super_admin', name: 'Super Admin', permissions: [...ALL_PERMISSIONS], isSystem: true, updatedAt: now },
        { id: 'admin',       name: 'Admin',       permissions: DEFAULT_ROLE_PERMISSIONS.admin,  isSystem: true,  updatedAt: now },
        { id: 'editor',      name: 'Editor',      permissions: DEFAULT_ROLE_PERMISSIONS.editor, isSystem: false, updatedAt: now },
        { id: 'viewer',      name: 'Viewer',      permissions: DEFAULT_ROLE_PERMISSIONS.viewer, isSystem: false, updatedAt: now },
      ]
      for (const role of roles) {
        batch.set(adminDb.collection(COLLECTIONS.ROLES).doc(role.id), role)
      }
      await batch.commit()
    }

    return NextResponse.json({
      success: true,
      message: `User ${email} created as super_admin. You can now log in at /admin/login.`,
      user: { uid, email, role: 'super_admin' },
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Bootstrap failed'
    console.error('[bootstrap]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
