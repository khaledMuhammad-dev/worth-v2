export const dynamic = 'force-dynamic'

import { getContentData, getWorkProjects } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import WorkPageClient from './work-client'
import type { WorkContent } from '@/lib/types/content'

export default async function WorkPage() {
  const [content, projects] = await Promise.all([
    getContentData<WorkContent>('work'),
    getWorkProjects(),
  ])

  return (
    <PageContentProvider pageContent={content}>
      <WorkPageClient projects={projects} />
    </PageContentProvider>
  )
}
