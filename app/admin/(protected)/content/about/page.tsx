'use client'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function AboutContentPage() {
  return (
    <ContentForm
      page="about"
      siteHref="/about"
      fields={[
        {
          nameEN: 'heroTitleEN', nameAR: 'heroTitleAR',
          labelEN: 'Hero Title (EN)', labelAR: 'Hero Title (AR)',
          type: 'input',
          accentWord: { nameEN: 'heroAccentWordEN', nameAR: 'heroAccentWordAR' },
        },
        { nameEN: 'heroSubtitleEN', nameAR: 'heroSubtitleAR', labelEN: 'Hero Subtitle (EN)', labelAR: 'Hero Subtitle (AR)', type: 'textarea', rows: 2 },
        { nameEN: 'whoWeAreTitleEN', nameAR: 'whoWeAreTitleAR', labelEN: 'Who We Are Title (EN)', labelAR: 'Who We Are Title (AR)', type: 'input' },
        { nameEN: 'whoWeAreTextEN', nameAR: 'whoWeAreTextAR', labelEN: 'Who We Are Text (EN)', labelAR: 'Who We Are Text (AR)', type: 'textarea', rows: 4 },
        { nameEN: 'philosophyTitleEN', nameAR: 'philosophyTitleAR', labelEN: 'Philosophy Title (EN)', labelAR: 'Philosophy Title (AR)', type: 'input' },
        { nameEN: 'philosophyTextEN', nameAR: 'philosophyTextAR', labelEN: 'Philosophy Text (EN)', labelAR: 'Philosophy Text (AR)', type: 'textarea', rows: 3 },
      ]}
    />
  )
}
