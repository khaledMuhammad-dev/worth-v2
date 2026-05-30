export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { getBlogMeta, getBlogPost } from '@/lib/content'
import ArticleDetailClient from './article-client'

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const allMeta = await getBlogMeta()
  const meta = allMeta.find(p => (p.slug ?? p.id) === slug)
  if (!meta) notFound()
  const content = (await getBlogPost(slug)) ?? ''
  const related = allMeta.filter(p => (p.slug ?? p.id) !== slug && p.tags.some(t => meta.tags.includes(t))).slice(0, 3)
  return <ArticleDetailClient meta={meta} content={content} related={related} />
}
