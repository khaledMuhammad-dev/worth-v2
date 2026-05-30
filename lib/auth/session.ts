import 'server-only'
import { cookies } from 'next/headers'
import { adminAuth } from '@/lib/firebase/admin'

const SESSION_COOKIE_NAME = '__worth_session'
const SESSION_DURATION_MS  = 14 * 24 * 60 * 60 * 1000

export async function createSessionCookie(idToken: string): Promise<void> {
  const sessionCookie = await adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION_MS,
  })
  ;(await cookies()).set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path:     '/',
    maxAge:   SESSION_DURATION_MS / 1000,
  })
}

export async function revokeSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (session) {
    try {
      const decoded = await adminAuth.verifySessionCookie(session)
      await adminAuth.revokeRefreshTokens(decoded.sub)
    } catch {}
  }
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path:     '/',
    maxAge:   0,
  })
}

export async function getSessionUser() {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!session) return null
  try {
    return await adminAuth.verifySessionCookie(session, true)
  } catch {
    return null
  }
}
