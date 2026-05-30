import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'

export async function GET(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_CONTACT_VIEW)
  if ('error' in auth) return auth.error

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.CONTACTS)
      .orderBy('submittedAt', 'desc')
      .get()
    const contacts = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ contacts })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
  }
}
