'use client'

import { useEffect, useRef } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, onSnapshot } from 'firebase/firestore'
import { useQueryClient } from '@tanstack/react-query'
import { auth, db } from '@/lib/firebase/client'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import { COLLECTIONS } from '@/lib/firebase/collections'
import {
  mapPresenceDoc,
  sortPresenceUsers,
  PRESENCE_POLL_MS,
  type PresenceUser,
} from '@/lib/presence'
import { useCurrentUser } from '@/stores/auth.store'

async function fetchPresenceViaApi(): Promise<PresenceUser[]> {
  const res = await authFetch('/api/admin/presence')
  if (!res.ok) return []
  const data = await res.json()
  return (data.users ?? []) as PresenceUser[]
}

function snapshotToUsers(
  docs: { id: string; data: () => Record<string, unknown> }[],
  excludeUid?: string
): PresenceUser[] {
  const users: PresenceUser[] = []

  for (const doc of docs) {
    if (excludeUid && doc.id === excludeUid) continue
    const user = mapPresenceDoc(doc.id, doc.data())
    if (user) users.push(user)
  }

  return sortPresenceUsers(users)
}

export function useRealtimePresence() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const unsubRef = useRef<(() => void) | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!user?.uid) return

    let cancelled = false

    function setUsers(users: PresenceUser[]) {
      queryClient.setQueryData(queryKeys.presence.list(), users)
    }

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

    async function syncViaApi() {
      const users = await fetchPresenceViaApi()
      if (!cancelled) setUsers(users)
    }

    function startPolling() {
      if (pollRef.current) return

      void syncViaApi()
      pollRef.current = setInterval(() => {
        void syncViaApi()
      }, PRESENCE_POLL_MS)
    }

    function startSnapshot(firebaseUid: string) {
      if (firebaseUid !== user!.uid) {
        startPolling()
        return
      }

      stopPoll()

      unsubRef.current = onSnapshot(
        collection(db, COLLECTIONS.PRESENCE),
        (snapshot) => {
          if (cancelled) return
          setUsers(snapshotToUsers(snapshot.docs, user!.uid))
        },
        (error) => {
          console.error('[Presence] Firestore listener error:', error)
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

    return () => {
      cancelled = true
      authUnsub()
      stopSnapshot()
      stopPoll()
    }
  }, [user?.uid, queryClient])
}
