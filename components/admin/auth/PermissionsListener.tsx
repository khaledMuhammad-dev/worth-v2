'use client'

import { useRealtimePermissions } from '@/hooks/useRealtimePermissions'

export function PermissionsListener() {
  useRealtimePermissions()
  return null
}
