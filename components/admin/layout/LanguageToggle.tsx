'use client'
import { useUIStore } from '@/stores/ui.store'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { adminI18n } from '@/providers/AdminI18nProvider'
import { useEffect } from 'react'

export function AdminLanguageToggle() {
  const { t } = useTranslation('admin')
  const language = useUIStore((s) => s.language)
  const setLanguage = useUIStore((s) => s.setLanguage)

  function toggle() {
    const next = language === 'en' ? 'ar' : 'en'
    setLanguage(next)
    adminI18n.changeLanguage(next)
    document.documentElement.dir  = next === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = next
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className="h-9 font-semibold text-sm min-w-[42px]"
        >
          {language === 'en' ? 'AR' : 'EN'}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {language === 'en' ? t('common.arabic') : t('common.english')}
      </TooltipContent>
    </Tooltip>
  )
}
