'use client'

import { useRealtimePresence } from '@/hooks/useRealtimePresence'

export function PresenceListener() {
  useRealtimePresence()
  return null
}
