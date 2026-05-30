'use client'
import { useTranslation } from 'react-i18next'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function AboutContentPage() {
  const { t } = useTranslation('admin')

  return (
    <ContentForm
      page="about"
      siteHref="/about"
      fields={[
        {
          nameEN: 'heroTitleEN', nameAR: 'heroTitleAR',
          labelEN: t('aboutContent.heroTitleEN'), labelAR: t('aboutContent.heroTitleAR'),
          type: 'input',
          accentWord: { nameEN: 'heroAccentWordEN', nameAR: 'heroAccentWordAR' },
        },
        {
          nameEN: 'heroSubtitleEN', nameAR: 'heroSubtitleAR',
          labelEN: t('aboutContent.heroSubtitleEN'), labelAR: t('aboutContent.heroSubtitleAR'),
          type: 'textarea', rows: 2,
        },
        {
          nameEN: 'whoWeAreTitleEN', nameAR: 'whoWeAreTitleAR',
          labelEN: t('aboutContent.whoWeAreTitleEN'), labelAR: t('aboutContent.whoWeAreTitleAR'),
          type: 'input',
        },
        {
          nameEN: 'whoWeAreTextEN', nameAR: 'whoWeAreTextAR',
          labelEN: t('aboutContent.whoWeAreTextEN'), labelAR: t('aboutContent.whoWeAreTextAR'),
          type: 'textarea', rows: 4,
        },
        {
          nameEN: 'philosophyTitleEN', nameAR: 'philosophyTitleAR',
          labelEN: t('aboutContent.philosophyTitleEN'), labelAR: t('aboutContent.philosophyTitleAR'),
          type: 'input',
        },
        {
          nameEN: 'philosophyTextEN', nameAR: 'philosophyTextAR',
          labelEN: t('aboutContent.philosophyTextEN'), labelAR: t('aboutContent.philosophyTextAR'),
          type: 'textarea', rows: 3,
        },
      ]}
    />
  )
}
