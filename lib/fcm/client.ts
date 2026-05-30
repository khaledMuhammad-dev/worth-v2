'use client'

import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging'
import { app } from '@/lib/firebase/client'

let messagingInstance: Messaging | null = null

export function getMessagingInstance(): Messaging | null {
  if (typeof window === 'undefined') return null
  if (messagingInstance) return messagingInstance

  try {
    messagingInstance = getMessaging(app)
    return messagingInstance
  } catch (err) {
    console.warn('FCM not available:', err)
    return null
  }
}

export async function requestNotificationPermission(): Promise<{
  granted: boolean
  token:   string | null
  reason?: string
}> {
  if (!('Notification' in window)) {
    return { granted: false, token: null, reason: 'not_supported' }
  }

  if (Notification.permission === 'denied') {
    return { granted: false, token: null, reason: 'denied' }
  }

  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      return { granted: false, token: null, reason: 'dismissed' }
    }

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    })

    const messaging = getMessagingInstance()
    if (!messaging) {
      return { granted: true, token: null, reason: 'messaging_unavailable' }
    }

    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
    if (!vapidKey) {
      return { granted: true, token: null, reason: 'missing_vapid_key' }
    }

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    })

    return { granted: true, token }
  } catch (err) {
    console.error('FCM permission error:', err)
    return { granted: false, token: null, reason: 'error' }
  }
}

export function onForegroundMessage(
  callback: (payload: {
    title: string
    body:  string
    type?: string
    id?:   string
    data?: Record<string, string>
  }) => void
): () => void {
  const messaging = getMessagingInstance()
  if (!messaging) return () => {}

  return onMessage(messaging, (payload) => {
    const notification = payload.notification
    const data = payload.data ?? {}
    callback({
      title: notification?.title ?? 'Worth Agency',
      body:  notification?.body ?? '',
      type:  data.type,
      id:    data.id,
      data,
    })
  })
}

export async function removeFCMToken(_token: string): Promise<void> {
  const messaging = getMessagingInstance()
  if (!messaging) return
  const { deleteToken } = await import('firebase/messaging')
  await deleteToken(messaging)
}
