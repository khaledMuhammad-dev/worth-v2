/**
 * DEV-ONLY diagnostic endpoint — remove before shipping to production.
 * Tells you exactly which step in the auth flow is failing.
 *
 *   curl http://localhost:3000/api/admin/auth/diagnose?token=<idToken>
 */
import { type NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const token = request.nextUrl.searchParams.get('token')
  const steps: Record<string, string> = {}

  // Step 1: can we read env vars?
  steps['1_env_project_id']    = process.env.FIREBASE_ADMIN_PROJECT_ID     ? '✓ set' : '✗ MISSING'
  steps['1_env_client_email']  = process.env.FIREBASE_ADMIN_CLIENT_EMAIL   ? '✓ set' : '✗ MISSING'
  const rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? ''
  steps['1_env_private_key']   = rawKey.includes('REPLACE_WITH_ACTUAL_KEY')
    ? '✗ still placeholder — add real key'
    : rawKey.startsWith('-----BEGIN PRIVATE KEY-----')
      ? '✓ looks valid'
      : rawKey.length > 0
        ? `✗ unexpected format (starts with: ${rawKey.slice(0, 30)}...)`
        : '✗ MISSING'

  // Step 2: can we init Firebase Admin?
  let adminInitOk = false
  try {
    // force a call that requires the Admin SDK to be live
    await adminAuth.listUsers(1)
    adminInitOk = true
    steps['2_admin_sdk_init'] = '✓ Firebase Admin SDK initialised + connected'
  } catch (e: unknown) {
    steps['2_admin_sdk_init'] = `✗ ${e instanceof Error ? e.message : String(e)}`
  }

  // Step 3: verify the token (only if we got this far and a token was provided)
  let decoded: { uid?: string } = {}
  if (adminInitOk && token) {
    try {
      decoded = await adminAuth.verifyIdToken(token)
      steps['3_verify_id_token'] = `✓ valid — uid: ${decoded.uid}`
    } catch (e: unknown) {
      steps['3_verify_id_token'] = `✗ ${e instanceof Error ? e.message : String(e)}`
    }
  } else if (!token) {
    steps['3_verify_id_token'] = 'skipped — pass ?token=<idToken> to test'
  }

  // Step 4: does a user doc exist in Firestore?
  if (decoded.uid) {
    try {
      const doc = await adminDb.collection(COLLECTIONS.USERS).doc(decoded.uid).get()
      steps['4_firestore_user_doc'] = doc.exists
        ? `✓ exists — role: ${(doc.data() as Record<string, unknown>)?.role ?? 'unknown'}, isActive: ${(doc.data() as Record<string, unknown>)?.isActive}`
        : `✗ NO document for uid ${decoded.uid} — run the bootstrap endpoint to create one`
    } catch (e: unknown) {
      steps['4_firestore_user_doc'] = `✗ Firestore error: ${e instanceof Error ? e.message : String(e)}`
    }
  }

  return NextResponse.json({ steps }, { status: 200 })
}
