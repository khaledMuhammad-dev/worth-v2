export const dynamic = 'force-dynamic'

import { getContentData } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import PricingPageClient from './pricing-client'
import type { PricingContent } from '@/lib/types/content'

export default async function PricingPage() {
  const content = await getContentData<PricingContent>('pricing')
  return (
    <PageContentProvider pageContent={content}>
      <PricingPageClient content={content} />
    </PageContentProvider>
  )
}
