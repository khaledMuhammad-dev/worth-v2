import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { requirePermission } from '@/lib/auth/require-permission'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { revalidateWorkProjects } from '@/lib/revalidate'

export async function POST(request: NextRequest) {
  const auth = await requirePermission(request, PERMISSIONS.CONTENT_WORK_EDIT)
  if ('error' in auth) return auth.error

  try {
    const { action, slugs } = await request.json() as {
      action: 'delete' | 'feature' | 'unfeature' | 'activate' | 'deactivate'
      slugs: string[]
    }

    if (!Array.isArray(slugs) || slugs.length === 0) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const batch = adminDb.batch()
    const now = new Date().toISOString()

    for (const slug of slugs) {
      const ref = adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug)
      if (action === 'delete') {
        batch.delete(ref)
      } else {
        const updates: Record<string, unknown> = { updatedAt: now }
        if (action === 'feature') updates.featured = true
        if (action === 'unfeature') updates.featured = false
        if (action === 'activate') updates.isActive = true
        if (action === 'deactivate') updates.isActive = false
        batch.update(ref, updates)
      }
    }

    await batch.commit()
    await revalidateWorkProjects()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed bulk action' }, { status: 500 })
  }
}
