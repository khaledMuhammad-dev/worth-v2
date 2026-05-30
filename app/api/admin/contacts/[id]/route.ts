import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { contactUpdateSchema } from '@/schemas/contact-submission.schema'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_CONTACT_VIEW)
  if ('error' in auth) return auth.error
  const { id } = await params

  try {
    const doc = await adminDb.collection(COLLECTIONS.CONTACTS).doc(id).get()
    if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ contact: { id: doc.id, ...doc.data() } })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch contact' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_CONTACT_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth
  const { id } = await params

  try {
    const body = await request.json()
    const parsed = contactUpdateSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    await adminDb.collection(COLLECTIONS.CONTACTS).doc(id).set({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.uid,
    }, { merge: true })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'contact_updated', resource: 'contacts', resourceId: id, severity: 'info',
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 })
  }
}
