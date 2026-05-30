/**
 * Upsert a Firebase Auth user as super_admin in Firestore and seed roles.
 * Usage: node scripts/seed-super-admin.mjs
 */
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const UID = 'DADQhmo3AdcANFYOL16WyHafSdZ2'
const EMAIL = 'khaledmuhammad.dev@gmail.com'
const DISPLAY_NAME = 'khaled muhammad'

const ALL_PERMISSIONS = [
  'users:all:view', 'users:all:create', 'users:all:update', 'users:all:delete',
  'roles:all:view', 'roles:all:update',
  'content:home:view', 'content:home:edit',
  'content:about:view', 'content:about:edit',
  'content:services:view', 'content:services:edit',
  'content:pricing:view', 'content:pricing:edit',
  'content:work:view', 'content:work:edit',
  'content:contact:view', 'content:contact:edit',
  'content:navigation:view', 'content:navigation:edit',
  'blog:all:view', 'blog:all:create', 'blog:all:update', 'blog:all:delete', 'blog:all:publish',
  'announcements:all:view', 'announcements:all:create', 'announcements:all:update', 'announcements:all:delete',
  'media:all:view', 'media:all:create', 'media:all:delete',
  'activity:all:view', 'activity:all:delete',
  'settings:all:view', 'settings:all:edit',
  'backup:all:view', 'backup:all:export',
]

const DEFAULT_ROLE_PERMISSIONS = {
  super_admin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter((p) => !p.startsWith('backup')),
  editor: [
    'blog:all:view', 'blog:all:create', 'blog:all:update',
    'content:home:view', 'content:home:edit',
    'content:about:view', 'content:about:edit',
    'content:services:view', 'content:services:edit',
    'content:pricing:view', 'content:pricing:edit',
    'content:work:view', 'content:work:edit',
    'content:contact:view', 'content:contact:edit',
    'content:navigation:view', 'content:navigation:edit',
    'media:all:view', 'media:all:create',
    'announcements:all:view', 'announcements:all:create', 'announcements:all:update',
  ],
  viewer: [
    'blog:all:view',
    'content:home:view', 'content:about:view', 'content:services:view',
    'content:pricing:view', 'content:work:view', 'content:contact:view',
    'content:navigation:view',
    'media:all:view',
    'announcements:all:view',
    'activity:all:view',
  ],
}

function loadEnv() {
  const envPath = resolve(root, '.env.local')
  const text = readFileSync(envPath, 'utf8')
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq)
    let val = trimmed.slice(eq + 1)
    if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = val
  }
}

function initFirebase() {
  if (getApps().length > 0) return getFirestore()
  const saJson = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON
  if (!saJson) {
    throw new Error('FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON missing in .env.local')
  }
  initializeApp({ credential: cert(JSON.parse(saJson)) })
  return getFirestore()
}

async function main() {
  loadEnv()
  const db = initFirebase()
  const now = new Date().toISOString()

  const userRef = db.collection('users').doc(UID)
  const existing = await userRef.get()
  const user = {
    uid: UID,
    email: EMAIL,
    displayName: DISPLAY_NAME,
    role: 'super_admin',
    isActive: true,
    updatedAt: now,
    ...(existing.exists ? {} : { createdAt: now }),
  }
  await userRef.set(user, { merge: true })
  console.log(`✓ users/${UID} → super_admin (${existing.exists ? 'updated' : 'created'})`)

  const roles = [
    { id: 'super_admin', name: 'Super Admin', permissions: ALL_PERMISSIONS, isSystem: true },
    { id: 'admin', name: 'Admin', permissions: DEFAULT_ROLE_PERMISSIONS.admin, isSystem: true },
    { id: 'editor', name: 'Editor', permissions: DEFAULT_ROLE_PERMISSIONS.editor, isSystem: false },
    { id: 'viewer', name: 'Viewer', permissions: DEFAULT_ROLE_PERMISSIONS.viewer, isSystem: false },
  ]

  const batch = db.batch()
  for (const role of roles) {
    batch.set(
      db.collection('roles').doc(role.id),
      { ...role, updatedAt: now },
      { merge: true }
    )
  }
  await batch.commit()
  console.log('✓ roles seeded (super_admin has all permissions)')

  console.log('\nDone. Log out and log in again at /admin/login')
}

main().catch((err) => {
  console.error('Failed:', err.message)
  process.exit(1)
})
