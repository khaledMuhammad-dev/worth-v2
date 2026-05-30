import { getContentData, getTeamMembers, getBrands } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import type { AboutContent } from '@/lib/types/content'
import AboutPageClient from './about-client'

export const dynamic = 'force-dynamic'

export default async function AboutPage() {
  const [content, team, brands] = await Promise.all([
    getContentData<AboutContent>('about'),
    getTeamMembers(),
    getBrands(),
  ])
  return (
    <PageContentProvider pageContent={content}>
      <AboutPageClient team={team} brands={brands} />
    </PageContentProvider>
  )
}
