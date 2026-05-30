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

export function mapPresenceDoc(
  uid: string,
  data: Record<string, unknown>,
  now = Date.now()
): PresenceUser | null {
  const lastInteractionAt = data.lastInteractionAt as string
  const lastSeenAt = data.lastSeenAt as string
  const status = computePresenceStatus(lastInteractionAt, lastSeenAt, now)
  if (!status) return null

  return {
    uid,
    displayName: (data.displayName as string) ?? '',
    email:       (data.email as string) ?? '',
    photoURL:    (data.photoURL as string) ?? '',
    role:        (data.role as string) ?? '',
    lastInteractionAt,
    lastSeenAt,
    status,
  }
}

export function sortPresenceUsers(users: PresenceUser[]): PresenceUser[] {
  return [...users].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1
    return (
      new Date(b.lastInteractionAt).getTime() -
      new Date(a.lastInteractionAt).getTime()
    )
  })
}
