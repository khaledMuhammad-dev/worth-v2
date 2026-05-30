export const PRESENCE_HEARTBEAT_MS = 60_000
export const PRESENCE_POLL_MS = 15_000
export const PRESENCE_STATUS_TICK_MS = 10_000
export const PRESENCE_IDLE_MS = 10 * 60_000
export const PRESENCE_OFFLINE_MS = 2 * 60_000
export const PRESENCE_ACTIVITY_THROTTLE_MS = 5_000

export type PresenceStatus = 'active' | 'idle'

export interface PresenceUser {
  uid:               string
  displayName:       string
  email:             string
  photoURL:          string
  role:              string
  lastInteractionAt: string
  lastSeenAt:        string
  status:            PresenceStatus
}

export function computePresenceStatus(
  lastInteractionAt: string,
  lastSeenAt: string,
  now = Date.now()
): PresenceStatus | null {
  const seenAt = new Date(lastSeenAt).getTime()
  if (Number.isNaN(seenAt) || now - seenAt > PRESENCE_OFFLINE_MS) return null

  const interactionAt = new Date(lastInteractionAt).getTime()
  if (Number.isNaN(interactionAt) || now - interactionAt > PRESENCE_IDLE_MS) {
    return 'idle'
  }

  return 'active'
}
