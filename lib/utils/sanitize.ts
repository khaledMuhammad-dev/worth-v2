export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim()
}

export function sanitizeString(input: unknown): string {
  if (typeof input !== 'string') return ''
  return stripHtml(input)
}

export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      result[key] = sanitizeString(value)
    } else if (Array.isArray(value)) {
      result[key] = value.map(v => typeof v === 'string' ? sanitizeString(v) : v)
    } else {
      result[key] = value
    }
  }
  return result as T
}
