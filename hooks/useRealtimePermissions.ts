'use client'

import { useEffect, useRef } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { auth, db } from '@/lib/firebase/client'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { PRESENCE_POLL_MS } from '@/lib/presence'
import { useAuthStore, useCurrentUser } from '@/stores/auth.store'
import { usePermissionsStore } from '@/stores/permissions.store'
import { clearPresence } from '@/components/admin/presence/PresenceTracker'
import type { AdminUser, RoleDefinition } from '@/lib/rbac/types'

function mapUserDoc(uid: string, data: Record<string, unknown>): AdminUser {
  return {
    uid,
    email:       (data.email as string) ?? '',
    displayName: (data.displayName as string) ?? '',
    photoURL:    (data.photoURL as string) ?? '',
    role:        (data.role as AdminUser['role']) ?? 'viewer',
    isActive:    (data.isActive as boolean) ?? false,
    createdAt:   (data.createdAt as string) ?? '',
    updatedAt:   (data.updatedAt as string) ?? '',
    lastLoginAt: data.lastLoginAt as string | undefined,
  }
}

function rolesToPermissions(
  docs: { id: string; data: () => Record<string, unknown> }[]
): Record<string, string[]> {
  const permissions: Record<string, string[]> = {}
  for (const roleDoc of docs) {
    permissions[roleDoc.id] = (roleDoc.data().permissions as string[]) ?? []
  }
  return permissions
}

async function forceLogout() {
  try { await clearPresence() } catch {}
  try { await authFetch('/api/admin/auth/session', { method: 'DELETE' }) } catch {}
  useAuthStore.getState().logout()
  window.location.href = '/admin/login'
}

async function fetchUserViaApi(uid: string): Promise<AdminUser | null> {
  const res = await authFetch(`/api/admin/users/${uid}`)
  if (!res.ok) return null
  const data = await res.json()
  return mapUserDoc(uid, data)
}

async function fetchRolesViaApi(): Promise<Record<string, string[]>> {
  const res = await authFetch('/api/admin/roles')
  if (!res.ok) return {}
  const data = await res.json()
  const permissions: Record<string, string[]> = {}
  for (const role of (data.roles ?? []) as RoleDefinition[]) {
    permissions[role.id] = role.permissions ?? []
  }
  return permissions
}

export function useRealtimePermissions() {
  const { t } = useTranslation('admin')
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const updateUser = useAuthStore((s) => s.updateUser)
  const setRolePermissions = usePermissionsStore((s) => s.setRolePermissions)
  const userUnsubRef = useRef<(() => void) | null>(null)
  const rolesUnsubRef = useRef<(() => void) | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!user?.uid) return

    let cancelled = false
    let userInitialized = false

    function stopPoll() {
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }

    function stopSnapshots() {
      userUnsubRef.current?.()
      userUnsubRef.current = null
      rolesUnsubRef.current?.()
      rolesUnsubRef.current = null
    }

    function applyRolePermissions(permissions: Record<string, string[]>) {
      setRolePermissions(permissions)
      queryClient.setQueryData(queryKeys.roles.list(), (prev: unknown) => {
        if (!prev || typeof prev !== 'object') return prev
        return { ...(prev as object), permissions }
      })
    }

    async function syncViaApi() {
      const [freshUser, permissions] = await Promise.all([
        fetchUserViaApi(user!.uid),
        fetchRolesViaApi(),
      ])
      if (cancelled) return

      if (freshUser) {
        if (!freshUser.isActive) {
          toast.error(t('auth.accountDisabled'))
          await forceLogout()
          return
        }
        updateUser(freshUser)
      }

      applyRolePermissions(permissions)
    }

    function fallbackToPolling() {
      stopSnapshots()
      startPolling()
    }

    function startPolling() {
      if (pollRef.current) return
      void syncViaApi()
      pollRef.current = setInterval(() => {
        void syncViaApi()
      }, PRESENCE_POLL_MS)
    }

    function startSnapshots(firebaseUid: string) {
      if (firebaseUid !== user!.uid) {
        startPolling()
        return
      }

      stopPoll()
      stopSnapshots()

      userUnsubRef.current = onSnapshot(
        doc(db, COLLECTIONS.USERS, user!.uid),
        (snapshot) => {
          if (cancelled || !snapshot.exists()) return

          const freshUser = mapUserDoc(snapshot.id, snapshot.data())
          if (!freshUser.isActive) {
            if (userInitialized) {
              toast.error(t('auth.accountDisabled'))
              void forceLogout()
            }
            return
          }

          updateUser(freshUser)
          userInitialized = true
        },
        (error) => {
          console.error('[Permissions] User listener error:', error)
          fallbackToPolling()
        }
      )

      rolesUnsubRef.current = onSnapshot(
        collection(db, COLLECTIONS.ROLES),
        (snapshot) => {
          if (cancelled) return
          applyRolePermissions(rolesToPermissions(snapshot.docs))
        },
        (error) => {
          console.error('[Permissions] Roles listener error:', error)
          fallbackToPolling()
        }
      )
    }

    const authUnsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (cancelled) return

      stopSnapshots()
      stopPoll()
      userInitialized = false

      if (firebaseUser?.uid === user.uid) {
        startSnapshots(firebaseUser.uid)
      } else {
        startPolling()
      }
    })

    return () => {
      cancelled = true
      authUnsub()
      stopSnapshots()
      stopPoll()
    }
  }, [user?.uid, updateUser, setRolePermissions, queryClient, t])
}
