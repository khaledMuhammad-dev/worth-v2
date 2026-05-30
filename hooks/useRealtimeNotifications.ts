'use client'

import { useEffect, useRef } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore'
import { toast } from 'sonner'
import { auth, db } from '@/lib/firebase/client'
import { authFetch } from '@/lib/auth/token'
import { useNotificationsStore, type AdminNotification } from '@/stores/notifications.store'
import { useCurrentUser } from '@/stores/auth.store'
import { onForegroundMessage } from '@/lib/fcm/client'

function playNotificationSound() {
  try {
    const audio = new Audio('/sounds/notification.mp3')
    audio.volume = 0.3
    audio.play().catch(() => {})
  } catch {}
}

async function fetchNotificationsViaApi(): Promise<AdminNotification[]> {
  const res = await authFetch('/api/admin/notifications')
  if (!res.ok) return []
  const data = await res.json()
  return (data.items ?? []) as AdminNotification[]
}

export function useRealtimeNotifications() {
  const user = useCurrentUser()
  const unsubRef = useRef<(() => void) | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const msgUnsubRef = useRef<(() => void) | null>(null)
  const knownIdsRef = useRef<Set<string>>(new Set())

  const { addNotification, setNotifications, setIsListening } = useNotificationsStore()

  useEffect(() => {
    if (!user?.uid) return

    let cancelled = false

    function stopPoll() {
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }

    function stopSnapshot() {
      unsubRef.current?.()
      unsubRef.current = null
    }

    async function startPolling() {
      if (pollRef.current) return

      async function poll() {
        if (cancelled) return
        const items = await fetchNotificationsViaApi()
        if (cancelled) return

        setNotifications(items)
        setIsListening(true)

        for (const item of items) {
          if (!knownIdsRef.current.has(item.id)) {
            knownIdsRef.current.add(item.id)
            if (knownIdsRef.current.size > 1) {
              toast(item.title, { description: item.body, duration: 6000 })
              playNotificationSound()
            }
          }
        }
      }

      await poll()
      pollRef.current = setInterval(poll, 15_000)
    }

    function startSnapshot(firebaseUid: string) {
      if (firebaseUid !== user!.uid) {
        startPolling()
        return
      }

      stopPoll()

      const notifQuery = query(
        collection(db, 'notifications', firebaseUid, 'items'),
        orderBy('createdAt', 'desc'),
        limit(50)
      )

      let isFirstLoad = true

      unsubRef.current = onSnapshot(
        notifQuery,
        (snapshot) => {
          if (cancelled) return

          if (isFirstLoad) {
            const items = snapshot.docs.map((d) => d.data() as AdminNotification)
            items.forEach((i) => knownIdsRef.current.add(i.id))
            setNotifications(items)
            isFirstLoad = false
            setIsListening(true)
            return
          }

          snapshot.docChanges().forEach((change) => {
            if (change.type !== 'added') return
            const notification = change.doc.data() as AdminNotification
            if (knownIdsRef.current.has(notification.id)) return

            knownIdsRef.current.add(notification.id)
            addNotification(notification)
            toast(notification.title, {
              description: notification.body,
              duration:    6000,
            })
            playNotificationSound()
          })
        },
        (error) => {
          console.error('[Notifications] Firestore listener error:', error)
          setIsListening(false)
          stopSnapshot()
          startPolling()
        }
      )
    }

    const authUnsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (cancelled) return

      stopSnapshot()
      stopPoll()

      if (firebaseUser?.uid === user.uid) {
        startSnapshot(firebaseUser.uid)
      } else {
        startPolling()
      }
    })

    msgUnsubRef.current = onForegroundMessage((payload) => {
      toast(payload.title, { description: payload.body, duration: 6000 })
      playNotificationSound()
    })

    return () => {
      cancelled = true
      authUnsub()
      stopSnapshot()
      stopPoll()
      msgUnsubRef.current?.()
      setIsListening(false)
    }
  }, [user?.uid, addNotification, setNotifications, setIsListening])
}
