'use client'

import { useEffect, useRef } from 'react'
import { authFetch } from '@/lib/auth/token'
import { useCurrentUser } from '@/stores/auth.store'
import {
  PRESENCE_HEARTBEAT_MS,
  PRESENCE_ACTIVITY_THROTTLE_MS,
} from '@/lib/presence'

async function clearPresence() {
  try {
    await authFetch('/api/admin/presence', { method: 'DELETE' })
  } catch {}
}

async function sendHeartbeat(lastInteractionAt: string) {
  try {
    await authFetch('/api/admin/presence', {
      method: 'POST',
      body:   JSON.stringify({ lastInteractionAt }),
    })
  } catch {}
}

/**
 * Tracks admin activity and sends presence heartbeats every minute.
 * Mounted once in the protected admin layout.
 */
export function PresenceTracker() {
  const user = useCurrentUser()
  const lastInteractionRef = useRef(Date.now())
  const lastThrottleRef = useRef(0)

  useEffect(() => {
    if (!user?.uid) return

    lastInteractionRef.current = Date.now()

    function recordInteraction() {
      const now = Date.now()
      if (now - lastThrottleRef.current < PRESENCE_ACTIVITY_THROTTLE_MS) return
      lastThrottleRef.current = now
      lastInteractionRef.current = now
    }

    const events: Array<keyof WindowEventMap> = [
      'click',
      'scroll',
      'keydown',
      'mousemove',
    ]

    events.forEach(event => {
      window.addEventListener(event, recordInteraction, { passive: true })
    })

    function heartbeat() {
      sendHeartbeat(new Date(lastInteractionRef.current).toISOString())
    }

    heartbeat()
    const interval = setInterval(heartbeat, PRESENCE_HEARTBEAT_MS)

    function handleUnload() {
      fetch('/api/admin/presence', {
        method:      'DELETE',
        credentials: 'include',
        keepalive:   true,
      }).catch(() => {})
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        recordInteraction()
        heartbeat()
      }
    }

    window.addEventListener('beforeunload', handleUnload)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, recordInteraction)
      })
      clearInterval(interval)
      window.removeEventListener('beforeunload', handleUnload)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      clearPresence()
    }
  }, [user?.uid])

  return null
}

export { clearPresence }
