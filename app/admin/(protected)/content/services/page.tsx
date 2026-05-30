'use client'
import { useTranslation } from 'react-i18next'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function ServicesContentPage() {
  const { t } = useTranslation('admin')

  return (
    <ContentForm
      page="services"
      siteHref="/services"
      fields={[
        {
          nameEN: 'heroTitleEN', nameAR: 'heroTitleAR',
          labelEN: t('servicesContent.heroTitleEN'), labelAR: t('servicesContent.heroTitleAR'),
          type: 'input',
          accentWord: { nameEN: 'heroAccentWordEN', nameAR: 'heroAccentWordAR' },
        },
        {
          nameEN: 'heroSubtitleEN', nameAR: 'heroSubtitleAR',
          labelEN: t('servicesContent.heroSubtitleEN'), labelAR: t('servicesContent.heroSubtitleAR'),
          type: 'textarea', rows: 2,
        },
      ]}
    />
  )
}
