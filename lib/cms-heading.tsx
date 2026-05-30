'use client'

import { cn } from '@/lib/utils'

interface CmsHeadingWithAccentProps {
  heading?: string
  accentWord?: string
  className?: string
  accentClassName?: string
  /** English headings use case-insensitive accent matching */
  caseInsensitive?: boolean
}

export function findAccentInHeading(
  heading: string,
  accent: string,
  caseInsensitive = false
): { before: string; word: string; after: string } | null {
  if (!heading || !accent) return null

  const idx = caseInsensitive
    ? heading.toLowerCase().indexOf(accent.toLowerCase())
    : heading.indexOf(accent)

  if (idx === -1) return null

  return {
    before: heading.slice(0, idx),
    word: heading.slice(idx, idx + accent.length),
    after: heading.slice(idx + accent.length),
  }

}

export function CmsHeadingWithAccent({
  heading,
  accentWord,
  className,
  accentClassName = 'text-primary dark:drop-shadow-[0_0_12px_rgba(249,115,22,0.4)]',
  caseInsensitive = false,
}: CmsHeadingWithAccentProps) {
  if (!heading) return null

  const parts = accentWord
    ? findAccentInHeading(heading, accentWord, caseInsensitive)
    : null

  if (!parts) {
    return <span className={className}>{heading}</span>
  }

  return (
    <span className={className}>
      {parts.before}
      <span className={cn('hero-accent accent-word', accentClassName)}>{parts.word}</span>
      {parts.after}
    </span>
  )
}
