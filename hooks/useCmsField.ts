'use client'

import { useTranslation } from 'react-i18next'

/** Pick EN/AR CMS text with i18n fallback when CMS field is empty. */
export function useCmsField(en?: string, ar?: string, fallbackKey?: string): string {
  const { i18n, t } = useTranslation()
  const isAr = i18n.language?.startsWith('ar')

  if (isAr && ar?.trim()) return ar
  if (en?.trim()) return en
  if (fallbackKey) return t(fallbackKey)
  return ''
}
