export const dynamic = 'force-dynamic'

import { getBlogMeta } from '@/lib/content'
import InsightsPageClient from './insights-client'

export default async function InsightsPage() {
  const posts = await getBlogMeta()
  return <InsightsPageClient posts={posts} />
}
