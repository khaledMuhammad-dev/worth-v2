import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { logActivity } from '@/lib/activity'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { announcementSchema } from '@/schemas/announcement.schema'
import { revalidateAnnouncements } from '@/lib/revalidate'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const snapshot = await adminDb.collection(COLLECTIONS.ANNOUNCEMENTS).orderBy('priority').get()
    const announcements = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ announcements })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch announcements' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const parsed = announcementSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const now = new Date().toISOString()
    const data = {
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
      createdBy: admin.uid,
    }

    const ref = await adminDb.collection(COLLECTIONS.ANNOUNCEMENTS).add(data)

    await logActivity({
      uid: admin.uid, userDisplayName: admin.displayName, userEmail: admin.email, userRole: admin.role,
      action: 'announcement_created', resource: 'announcements', resourceId: ref.id,
      resourceTitle: parsed.data.messageEN,
      severity: 'info',
    })

    revalidateAnnouncements()

    return NextResponse.json({ success: true, id: ref.id })
  } catch {
    return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 })
  }
}
