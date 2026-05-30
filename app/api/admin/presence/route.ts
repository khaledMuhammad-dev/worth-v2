import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { computePresenceStatus, type PresenceUser } from '@/lib/presence'
import { z } from 'zod'

const heartbeatSchema = z.object({
  lastInteractionAt: z.string().refine((s) => !Number.isNaN(Date.parse(s)), {
    message: 'Invalid timestamp',
  }),
})

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const snapshot = await adminDb.collection(COLLECTIONS.PRESENCE).get()
    const users: PresenceUser[] = []

    for (const doc of snapshot.docs) {
      const data = doc.data()
      const lastInteractionAt = data.lastInteractionAt as string
      const lastSeenAt = data.lastSeenAt as string
      const status = computePresenceStatus(lastInteractionAt, lastSeenAt)
      if (!status) continue
      if (doc.id === admin.uid) continue

      users.push({
        uid:               doc.id,
        displayName:       (data.displayName as string) ?? '',
        email:             (data.email as string) ?? '',
        photoURL:          (data.photoURL as string) ?? '',
        role:              (data.role as string) ?? '',
        lastInteractionAt,
        lastSeenAt,
        status,
      })
    }

    users.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1
      return new Date(b.lastInteractionAt).getTime() - new Date(a.lastInteractionAt).getTime()
    })

    return NextResponse.json({ users })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch presence' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const parsed = heartbeatSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
    }

    const now = new Date().toISOString()

    await adminDb.collection(COLLECTIONS.PRESENCE).doc(admin.uid).set({
      uid:               admin.uid,
      displayName:       admin.displayName,
      email:             admin.email,
      photoURL:          admin.photoURL ?? '',
      role:              admin.role,
      lastInteractionAt: parsed.data.lastInteractionAt,
      lastSeenAt:        now,
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update presence' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    await adminDb.collection(COLLECTIONS.PRESENCE).doc(admin.uid).delete()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to clear presence' }, { status: 500 })
  }
}
