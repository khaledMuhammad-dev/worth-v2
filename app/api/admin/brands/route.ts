import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { brandSchema } from '@/schemas/brand.schema'
import { revalidateBrands } from '@/lib/revalidate'

export async function GET(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_VIEW)
  if ('error' in auth) return auth.error

  try {
    const snapshot = await adminDb
      .collection(COLLECTIONS.BRANDS)
      .orderBy('order', 'asc')
      .get()
    const brands = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ brands })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch brands' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error
  const { admin } = auth

  try {
    const body = await request.json()
    const parsed = brandSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const count = (await adminDb.collection(COLLECTIONS.BRANDS).count().get()).data().count
    const data = { ...parsed.data, order: parsed.data.order ?? count }

    const ref = await adminDb.collection(COLLECTIONS.BRANDS).add(data)

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'brand_created', resource: 'brands', resourceId: ref.id,
      resourceTitle: parsed.data.name, severity: 'info',
    })

    revalidateBrands()
    return NextResponse.json({ success: true, id: ref.id })
  } catch {
    return NextResponse.json({ error: 'Failed to create brand' }, { status: 500 })
  }
}
