import { notFound } from 'next/navigation'
import { getContentData, getWorkProject, getWorkProjects } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import type { WorkContent } from '@/lib/types/content'
import ProjectDetailPageClient from './project-client'

export const dynamic = 'force-dynamic'

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const [content, project, allProjects] = await Promise.all([
    getContentData<WorkContent>('work'),
    getWorkProject(slug),
    getWorkProjects(),
  ])

  if (!project || !project.isActive) notFound()

  return (
    <PageContentProvider pageContent={content}>
      <ProjectDetailPageClient project={project} allProjects={allProjects} />
    </PageContentProvider>
  )
}
