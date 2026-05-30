import 'server-only'
import { getApps, initializeApp, cert, type App } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import { getAuth, type Auth } from 'firebase-admin/auth'

let _app: App | null = null
let _db: Firestore | null = null
let _auth: Auth | null = null

function getAdminApp(): App {
  if (_app) return _app
  const existing = getApps()
  if (existing.length > 0) {
    _app = existing[0]
    return _app
  }

  // Prefer JSON file (avoids private-key newline formatting issues)
  const saJson = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON
  if (saJson) {
    _app = initializeApp({ credential: cert(JSON.parse(saJson)) })
    return _app
  }

  // Fall back to individual env vars — fix double-escaped newlines either way
  const rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? ''
  const privateKey = rawKey.includes('\\n')
    ? rawKey.replace(/\\n/g, '\n')   // literal \n  → real newline
    : rawKey                          // already has real newlines (dotenv expanded them)

  _app = initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey,
    }),
  })
  return _app
}

export function getAdminDb(): Firestore {
  if (!_db) _db = getFirestore(getAdminApp())
  return _db
}

export function getAdminAuth(): Auth {
  if (!_auth) _auth = getAuth(getAdminApp())
  return _auth
}

// Proxy so callers can use `adminDb.collection(...)` directly
export const adminDb: Firestore = new Proxy({} as Firestore, {
  get(_target, prop: string) {
    const db = getAdminDb()
    const val = (db as unknown as Record<string, unknown>)[prop]
    return typeof val === 'function' ? (val as Function).bind(db) : val
  },
})

export const adminAuth: Auth = new Proxy({} as Auth, {
  get(_target, prop: string) {
    const auth = getAdminAuth()
    const val = (auth as unknown as Record<string, unknown>)[prop]
    return typeof val === 'function' ? (val as Function).bind(auth) : val
  },
})
