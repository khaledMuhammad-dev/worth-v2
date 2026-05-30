import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { FieldValue } from 'firebase-admin/firestore'

export interface ActivityLogEntry {
  uid:              string
  userDisplayName:  string
  userEmail:        string
  userPhotoURL?:    string
  userRole:         string
  action:           string
  resource:         string
  resourceId?:      string
  resourceTitle?:   string
  changes?:         { before?: unknown; after?: unknown }
  ipAddress?:       string
  severity:         'info' | 'warning' | 'critical'
}

export async function logActivity(entry: ActivityLogEntry): Promise<void> {
  try {
    await adminDb.collection(COLLECTIONS.ACTIVITY_LOG).add({
      ...entry,
      createdAt: FieldValue.serverTimestamp(),
    })
  } catch {
    // Activity logging is non-fatal
  }
}
