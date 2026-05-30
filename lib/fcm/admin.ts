import 'server-only'

import { getMessaging } from 'firebase-admin/messaging'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'

export interface SendNotificationOptions {
  targetUids?:  string[]
  targetRoles?: string[]
  title:        string
  body:         string
  type:         'contact' | 'booking' | 'blog' | 'system'
  resourceId?:  string
  data?:        Record<string, string>
}

export async function sendAdminNotification(opts: SendNotificationOptions): Promise<void> {
  try {
    let uids: string[] = opts.targetUids ?? []

    if (uids.length === 0) {
      const snapshot = await adminDb
        .collection(COLLECTIONS.USERS)
        .where('isActive', '==', true)
        .get()
      uids = snapshot.docs.map((d) => d.id)
    }

    if (uids.length === 0) return

    const notificationId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const notificationDoc = {
      id:         notificationId,
      type:       opts.type,
      title:      opts.title,
      body:       opts.body,
      resourceId: opts.resourceId ?? null,
      data:       opts.data ?? {},
      read:       false,
      createdAt:  new Date().toISOString(),
    }

    await Promise.all(
      uids.map((uid) =>
        adminDb
          .collection(COLLECTIONS.NOTIFICATIONS)
          .doc(uid)
          .collection('items')
          .doc(notificationId)
          .set(notificationDoc)
      )
    )

    const fcmTokens: string[] = []
    await Promise.all(
      uids.map(async (uid) => {
        const tokenSnapshot = await adminDb
          .collection(COLLECTIONS.FCM_TOKENS)
          .where('uid', '==', uid)
          .where('isActive', '==', true)
          .get()
        tokenSnapshot.docs.forEach((d) => {
          const token = d.data().token as string | undefined
          if (token) fcmTokens.push(token)
        })
      })
    )

    if (fcmTokens.length === 0) return

    const messaging = getMessaging()
    const fcmData: Record<string, string> = {
      type:       opts.type,
      id:         notificationId,
      resourceId: opts.resourceId ?? '',
      ...opts.data,
    }

    const link =
      opts.type === 'contact'
        ? '/admin/contacts'
        : opts.type === 'booking'
          ? '/admin/contacts?mode=call'
          : opts.type === 'blog'
            ? '/admin/blog'
            : '/admin'

    const BATCH_SIZE = 500
    for (let i = 0; i < fcmTokens.length; i += BATCH_SIZE) {
      const batch = fcmTokens.slice(i, i + BATCH_SIZE)

      const response = await messaging.sendEachForMulticast({
        tokens: batch,
        notification: {
          title: opts.title,
          body:  opts.body,
        },
        data: fcmData,
        webpush: {
          notification: {
            title:    opts.title,
            body:     opts.body,
            icon:     '/favicon.ico',
            badge:    '/favicon.ico',
            tag:      notificationId,
            renotify: false,
          },
          fcmOptions: { link },
        },
        android: { priority: 'high' },
        apns: {
          payload: { aps: { 'content-available': 1 } },
        },
      })

      response.responses.forEach((resp, idx) => {
        if (resp.success) return
        const errorCode = resp.error?.code
        if (
          errorCode === 'messaging/registration-token-not-registered' ||
          errorCode === 'messaging/invalid-registration-token'
        ) {
          const invalidToken = batch[idx]
          adminDb
            .collection(COLLECTIONS.FCM_TOKENS)
            .where('token', '==', invalidToken)
            .get()
            .then((snap) => {
              snap.docs.forEach((d) =>
                d.ref.update({
                  isActive:      false,
                  invalidatedAt: new Date().toISOString(),
                })
              )
            })
            .catch(() => {})
        }
      })
    }
  } catch (err) {
    console.error('[FCM] sendAdminNotification failed:', err)
  }
}
