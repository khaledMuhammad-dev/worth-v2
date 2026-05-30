export const dynamic = 'force-dynamic'

import { getContentData } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import ServicesPageClient from './services-client'
import type { ServicesContent } from '@/lib/types/content'

export default async function ServicesPage() {
  const content = await getContentData<ServicesContent>('services')
  return (
    <PageContentProvider pageContent={content}>
      <ServicesPageClient />
    </PageContentProvider>
  )
}
