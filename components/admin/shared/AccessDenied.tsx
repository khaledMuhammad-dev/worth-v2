'use client'

import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/admin/shared/EmptyState'

export function AccessDenied() {
  const { t } = useTranslation('admin')
  const router = useRouter()

  return (
    <EmptyState
      title={t('common.accessDenied')}
      description={t('common.accessDeniedDesc')}
      action={{ label: t('nav.dashboard'), onClick: () => router.push('/admin') }}
      className="py-24"
    />
  )
}
