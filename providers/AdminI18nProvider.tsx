'use client'
import { useEffect, useRef } from 'react'
import { I18nextProvider } from 'react-i18next'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enAdmin from '@/locales/admin/en.json'
import arAdmin from '@/locales/admin/ar.json'

const adminI18n = i18n.createInstance()

adminI18n.use(initReactI18next).init({
  lng:          'en',
  fallbackLng:  'en',
  resources: {
    en: { admin: enAdmin },
    ar: { admin: arAdmin },
  },
  ns:          ['admin'],
  defaultNS:   'admin',
  interpolation: { escapeValue: false },
})

export function AdminI18nProvider({
  children,
  language,
}: {
  children: React.ReactNode
  language: 'en' | 'ar'
}) {
  const initialized = useRef(false)

  useEffect(() => {
    adminI18n.changeLanguage(language)
    document.documentElement.dir  = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      adminI18n.changeLanguage(language)
    }
  }, [])

  return <I18nextProvider i18n={adminI18n}>{children}</I18nextProvider>
}

export { adminI18n }
