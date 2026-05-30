import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { revalidateTeam } from '@/lib/revalidate'

export async function PUT(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_ABOUT_EDIT)
  if ('error' in auth) return auth.error

  try {
    const { items } = await request.json() as { items: { id: string; order: number }[] }
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const batch = adminDb.batch()
    const now = new Date().toISOString()
    for (const item of items) {
      batch.update(adminDb.collection(COLLECTIONS.TEAM).doc(item.id), {
        order: item.order,
        updatedAt: now,
      })
    }
    await batch.commit()

    revalidateTeam()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to reorder team' }, { status: 500 })
  }
}
