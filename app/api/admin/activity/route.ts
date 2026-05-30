import { type NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { Timestamp } from 'firebase-admin/firestore'

export async function GET(request: NextRequest) {
  const admin = await verifyAdminSession(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = request.nextUrl
  const page     = Number(searchParams.get('page') ?? 1)
  const pageSize = Number(searchParams.get('pageSize') ?? 25)
  const search   = searchParams.get('search')
  const sort     = searchParams.get('sort')

  try {
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    let query = adminDb
      .collection(COLLECTIONS.ACTIVITY_LOG)
      .where('createdAt', '>=', Timestamp.fromDate(ninetyDaysAgo))
      .orderBy('createdAt', 'desc')

    const snapshot = await query.limit(500).get()
    let entries: Record<string, unknown>[] = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString() ?? d.data().createdAt,
    }))

    const uids = [...new Set(entries.map(e => e.uid as string).filter(Boolean))]
    const photoMap: Record<string, string> = {}

    if (uids.length > 0) {
      const userDocs = await Promise.all(
        uids.map(uid => adminDb.collection(COLLECTIONS.USERS).doc(uid).get())
      )
      userDocs.forEach(doc => {
        if (doc.exists) {
          photoMap[doc.id] = (doc.data()?.photoURL as string) ?? ''
        }
      })
    }

    entries = entries.map(entry => ({
      ...entry,
      userPhotoURL: (entry.userPhotoURL as string) || photoMap[entry.uid as string] || '',
    }))

    if (search) {
      const s = search.toLowerCase()
      entries = entries.filter(e =>
        (e.userDisplayName as string)?.toLowerCase().includes(s) ||
        (e.action as string)?.toLowerCase().includes(s) ||
        (e.resource as string)?.toLowerCase().includes(s)
      )
    }

    if (sort) {
      const [field, dir] = sort.split(':')
      const desc = dir === 'desc'
      entries = [...entries].sort((a, b) => {
        const av = a[field] ?? ''
        const bv = b[field] ?? ''
        const cmp = String(av).localeCompare(String(bv))
        return desc ? -cmp : cmp
      })
    }

    const totalCount = entries.length
    const pageCount  = Math.ceil(totalCount / pageSize)
    const paginated  = entries.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({ entries: paginated, totalCount, pageCount })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
  }
}
