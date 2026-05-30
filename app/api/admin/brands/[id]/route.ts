import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { brandSchema } from '@/schemas/brand.schema'
import { revalidateBrands } from '@/lib/revalidate'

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
    const parsed = brandSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    await adminDb.collection(COLLECTIONS.BRANDS).doc(id).set(parsed.data, { merge: true })

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'brand_updated', resource: 'brands', resourceId: id,
      resourceTitle: parsed.data.name, severity: 'info',
    })

    revalidateBrands()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update brand' }, { status: 500 })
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
    await adminDb.collection(COLLECTIONS.BRANDS).doc(id).delete()

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'brand_deleted', resource: 'brands', resourceId: id, severity: 'warning',
    })

    revalidateBrands()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete brand' }, { status: 500 })
  }
}
