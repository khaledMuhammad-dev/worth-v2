'use client'
import { ContentForm } from '@/components/admin/content/ContentForm'

export default function ServicesContentPage() {
  return (
    <ContentForm
      page="services"
      siteHref="/services"
      fields={[
        {
          nameEN: 'heroTitleEN', nameAR: 'heroTitleAR',
          labelEN: 'Hero Title (EN)', labelAR: 'Hero Title (AR)',
          type: 'input',
          accentWord: { nameEN: 'heroAccentWordEN', nameAR: 'heroAccentWordAR' },
        },
        { nameEN: 'heroSubtitleEN', nameAR: 'heroSubtitleAR', labelEN: 'Hero Subtitle (EN)', labelAR: 'Hero Subtitle (AR)', type: 'textarea', rows: 2 },
      ]}
    />
  )
}
