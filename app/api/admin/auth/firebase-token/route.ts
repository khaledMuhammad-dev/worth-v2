import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth } from '@/lib/firebase/admin'
import { verifyAdminSession } from '@/lib/auth/verify'

/** Issue a Firebase custom token so the client SDK can read Firestore (notifications listener). */
export async function GET(request: NextRequest) {
  const user = await verifyAdminSession(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const token = await adminAuth.createCustomToken(user.uid)
    return NextResponse.json({ token })
  } catch {
    return NextResponse.json({ error: 'Failed to create auth token' }, { status: 500 })
  }
}
