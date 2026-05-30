'use client'

import { useEffect, useRef } from 'react'
import { onAuthStateChanged, signInWithCustomToken } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'
import { useCurrentUser } from '@/stores/auth.store'
import { authFetch } from '@/lib/auth/token'

/**
 * Keeps Firebase client auth in sync with the admin session cookie so
 * Firestore security rules (request.auth.uid) work for onSnapshot listeners.
 */
export function FirebaseAuthSync() {
  const user = useCurrentUser()
  const syncingRef = useRef(false)

  useEffect(() => {
    if (!user?.uid) return

    let cancelled = false

    async function ensureFirebaseAuth() {
      if (syncingRef.current) return
      if (auth.currentUser?.uid === user!.uid) return

      syncingRef.current = true
      try {
        const res = await authFetch('/api/admin/auth/firebase-token')
        if (!res.ok || cancelled) return

        const { token } = await res.json()
        if (!token || cancelled) return

        await signInWithCustomToken(auth, token)
      } catch (err) {
        console.error('[FirebaseAuthSync]', err)
      } finally {
        syncingRef.current = false
      }
    }

    ensureFirebaseAuth()

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (cancelled) return
      if (!firebaseUser || firebaseUser.uid !== user.uid) {
        ensureFirebaseAuth()
      }
    })

    return () => {
      cancelled = true
      unsub()
    }
  }, [user?.uid])

  return null
}
