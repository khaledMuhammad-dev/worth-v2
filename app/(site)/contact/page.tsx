export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { getContentData } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import ContactPageClient from './contact-client'
import { mergeContactContent } from '@/schemas/content/contact.schema'
import type { PricingContent } from '@/lib/types/content'

export default async function ContactPage() {
  const [rawContent, pricing] = await Promise.all([
    getContentData<Record<string, unknown>>('contact'),
    getContentData<PricingContent>('pricing'),
  ])

  const content = rawContent ? mergeContactContent(rawContent) : null
  const packages = (pricing?.packages ?? []).filter((pkg) => pkg.isActive)

  return (
    <PageContentProvider pageContent={content}>
      <Suspense fallback={null}>
        <ContactPageClient packages={packages} content={content} />
      </Suspense>
    </PageContentProvider>
  )
}
