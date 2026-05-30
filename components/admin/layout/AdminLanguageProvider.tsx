'use client'

import { useEffect } from 'react'
import { AdminI18nProvider, adminI18n } from '@/providers/AdminI18nProvider'
import { useAdminLanguage } from '@/stores/ui.store'

export function AdminLanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useAdminLanguage()

  useEffect(() => {
    adminI18n.changeLanguage(language)
    document.documentElement.dir  = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  return <AdminI18nProvider language={language}>{children}</AdminI18nProvider>
}
