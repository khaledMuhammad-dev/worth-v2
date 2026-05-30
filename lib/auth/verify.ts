import 'server-only'
import { type NextRequest } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import type { AdminUser } from '@/lib/rbac/types'

export async function verifyAdminSession(
  request: NextRequest
): Promise<AdminUser | null> {
  try {
    const session = request.cookies.get('__worth_session')?.value
    if (!session) return null

    const decoded = await adminAuth.verifySessionCookie(session, true)

    const userDoc = await adminDb
      .collection(COLLECTIONS.USERS)
      .doc(decoded.uid)
      .get()

    if (!userDoc.exists) return null
    const user = userDoc.data() as AdminUser
    if (!user.isActive) return null

    return user
  } catch {
    return null
  }
}
