'use client'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function NavigationContentPage() {
  return (
    <ContentForm
      page="navigation"
      siteHref="/"
      fields={[
        { nameEN: 'ctaLabelEN', nameAR: 'ctaLabelAR', labelEN: 'CTA Button Label (EN)', labelAR: 'CTA Button Label (AR)', type: 'input' },
      ]}
      includesSeo={false}
    />
  )
}
