import { formatInTimeZone, toZonedTime } from 'date-fns-tz'
import { format } from 'date-fns'

export const CAIRO_TZ = 'Africa/Cairo'

export function formatCairo(date: Date | string, fmt = 'MMM d, yyyy HH:mm'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return formatInTimeZone(d, CAIRO_TZ, fmt) + ' GMT+3'
}

export function toCairoTime(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  return toZonedTime(d, CAIRO_TZ)
}

export function formatRelative(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const secs = Math.floor(diff / 1000)
  if (secs < 60) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return format(d, 'MMM d, yyyy')
}
