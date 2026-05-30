'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePublicContent } from '@/providers/PublicContentProvider'
import { useAnnouncementsStore } from '@/stores/announcements.store'
import { cn } from '@/lib/utils'

export function AnnouncementBar() {
  const { announcements } = usePublicContent()
  const dismissedIds = useAnnouncementsStore((s) => s.dismissedIds)
  const dismiss = useAnnouncementsStore((s) => s.dismiss)
  const { i18n } = useTranslation()

  const active = announcements.find((a) => !dismissedIds.includes(a.id))
  if (!active) return null

  const message = i18n.language?.startsWith('ar') ? active.messageAR : active.messageEN
  const linkLabel = i18n.language?.startsWith('ar') ? active.linkLabelAR : active.linkLabelEN

  return (
    <div
      className="relative z-[60] w-full px-4 py-2 text-sm text-center"
      style={{ backgroundColor: active.bgColor, color: active.textColor }}
    >
      <div className="section-container flex items-center justify-center gap-2">
        {active.emoji && <span aria-hidden>{active.emoji}</span>}
        <span>{message}</span>
        {active.linkUrl && linkLabel && (
          <Link
            href={active.linkUrl}
            className="underline font-semibold ms-1 hover:opacity-90"
          >
            {linkLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={() => dismiss(active.id)}
          className={cn(
            'absolute end-4 top-1/2 -translate-y-1/2 p-1 rounded opacity-80 hover:opacity-100',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50'
          )}
          aria-label="Dismiss announcement"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
