import { getAnnouncements, getNavigation } from '@/lib/content'
import { PublicContentProvider } from '@/providers/PublicContentProvider'
import { SiteLayout } from '@/components/layout/SiteLayout'

export const dynamic = 'force-dynamic'

export default async function SiteRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [navigation, announcements] = await Promise.all([
    getNavigation(),
    getAnnouncements(),
  ])

  return (
    <PublicContentProvider navigation={navigation} announcements={announcements}>
      <SiteLayout>{children}</SiteLayout>
    </PublicContentProvider>
  )
}
