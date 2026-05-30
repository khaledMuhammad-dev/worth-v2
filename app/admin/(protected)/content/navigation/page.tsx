'use client'
import { useTranslation } from 'react-i18next'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function NavigationContentPage() {
  const { t } = useTranslation('admin')

  return (
    <ContentForm
      page="navigation"
      siteHref="/"
      fields={[
        {
          nameEN: 'ctaLabelEN', nameAR: 'ctaLabelAR',
          labelEN: t('navigationContent.ctaButtonLabelEN'),
          labelAR: t('navigationContent.ctaButtonLabelAR'),
          type: 'input',
        },
      ]}
      includesSeo={false}
    />
  )
}
