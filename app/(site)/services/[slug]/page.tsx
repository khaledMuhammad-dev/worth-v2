import { getContentData } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import type { ServicesContent } from '@/lib/types/content'
import ServiceDetailPageClient from './service-client'

export const dynamic = 'force-dynamic'

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const content = await getContentData<ServicesContent>('services')
  return (
    <PageContentProvider pageContent={content}>
      <ServiceDetailPageClient params={params} />
    </PageContentProvider>
  )
}
