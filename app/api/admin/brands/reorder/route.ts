import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { revalidateBrands } from '@/lib/revalidate'

export async function PUT(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error

  try {
    const { items } = await request.json() as { items: { id: string; order: number }[] }
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const batch = adminDb.batch()
    for (const item of items) {
      batch.update(adminDb.collection(COLLECTIONS.BRANDS).doc(item.id), { order: item.order })
    }
    await batch.commit()

    revalidateBrands()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to reorder brands' }, { status: 500 })
  }
}
