import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const exportData: Record<string, unknown[]> = {}

    const collections = [
      COLLECTIONS.CONTENT,
      COLLECTIONS.BLOG_META,
      COLLECTIONS.BLOG_POSTS,
      COLLECTIONS.ANNOUNCEMENTS,
      COLLECTIONS.ROLES,
      COLLECTIONS.MEDIA_LIBRARY,
    ]

    for (const col of collections) {
      const snapshot = await adminDb.collection(col).get()
      exportData[col] = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
    }

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'backup_exported', resource: 'backup',
      severity: 'info',
    })

    const json = JSON.stringify(exportData, null, 2)
    return new NextResponse(json, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="worth-backup-${new Date().toISOString().split('T')[0]}.json"`,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
