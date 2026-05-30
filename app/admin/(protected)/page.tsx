'use client'
import { useTranslation } from 'react-i18next'
import { useBlogListQuery } from '@/hooks/queries/useBlogQuery'
import { useUsersQuery } from '@/hooks/queries/useUsersQuery'
import { useAnnouncementsQuery } from '@/hooks/queries/useAnnouncementsQuery'
import { useCurrentUser } from '@/stores/auth.store'
import { StatsCard } from '@/components/admin/dashboard/StatsCard'
import { ActivityFeed } from '@/components/admin/dashboard/ActivityFeed'
import { ActiveUsersPanel } from '@/components/admin/dashboard/ActiveUsersPanel'
import { QuickActions } from '@/components/admin/dashboard/QuickActions'
import { ContentChecklist } from '@/components/admin/dashboard/ContentChecklist'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { FileText, Users, Megaphone, Globe } from 'lucide-react'

export default function DashboardPage() {
  const { t } = useTranslation('admin')
  const user = useCurrentUser()

  const { data: blogData, isLoading: blogLoading } = useBlogListQuery({ pageSize: 1000 })
  const { data: usersData, isLoading: usersLoading } = useUsersQuery({ pageSize: 1000 })
  const { data: announcementsData, isLoading: annLoading } = useAnnouncementsQuery()

  const posts         = blogData?.posts ?? []
  const publishedCount = posts.filter(p => p.status === 'published').length
  const draftCount    = posts.filter(p => p.status === 'draft').length
  const scheduledCount = posts.filter(p => p.status === 'scheduled').length

  const users       = usersData?.users ?? []
  const activeUsers = users.filter(u => u.isActive).length

  const announcements = announcementsData?.announcements ?? []
  const activeAnn     = announcements.filter(a => a.isActive).length

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dashboard.title')}
        description={user ? t('dashboard.welcomeBack', { name: user.displayName }) : ''}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title={t('dashboard.totalPosts')}
          value={posts.length}
          subtitle={t('dashboard.postsStats', { published: publishedCount, drafts: draftCount, scheduled: scheduledCount })}
          icon={FileText}
          isLoading={blogLoading}
        />
        <StatsCard
          title={t('dashboard.totalUsers')}
          value={users.length}
          subtitle={t('dashboard.usersActive', { count: activeUsers })}
          icon={Users}
          isLoading={usersLoading}
        />
        <StatsCard
          title={t('dashboard.activeAnnouncements')}
          value={activeAnn}
          subtitle={t('dashboard.announcementsTotal', { count: announcements.length })}
          icon={Megaphone}
          isLoading={annLoading}
        />
        <StatsCard
          title={t('dashboard.contentPages')}
          value={6}
          subtitle={t('dashboard.contentPagesList')}
          icon={Globe}
          isLoading={false}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Activity Feed */}
        <div className="lg:col-span-2 space-y-6">
          <ActivityFeed />
          <ActiveUsersPanel />
        </div>

        {/* Right: Quick Actions + Checklist */}
        <div className="space-y-6">
          <QuickActions />
          <ContentChecklist />
        </div>
      </div>
    </div>
  )
}
