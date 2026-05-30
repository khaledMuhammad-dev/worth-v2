'use client'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { AlertCircle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import type { FallbackProps } from 'react-error-boundary'

export function AdminErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const { t } = useTranslation('admin')
  const errorMessage = error instanceof Error ? error.message : String(error)
  const router = useRouter()
  const errorId = typeof window !== 'undefined' ? Date.now().toString(36) : 'unknown'

  return (
    <div className="flex min-h-[400px] items-center justify-center p-8">
      <Card className="max-w-md w-full p-8 text-center dark:bg-sop-surface dark:border-sop-border">
        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-3">
            <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-2 dark:text-sop-foreground">
          {t('common.somethingWrong')}
        </h2>

        <details className="mb-6 text-start">
          <summary className="text-sm text-muted-foreground dark:text-sop-muted cursor-pointer hover:text-foreground mb-2">
            {t('common.showErrorDetails')}
          </summary>
          <pre className="text-xs bg-muted dark:bg-sop-bg rounded-lg p-3 overflow-auto max-h-32 text-muted-foreground">
            {errorMessage}
          </pre>
        </details>

        <p className="text-xs text-muted-foreground dark:text-sop-subtle mb-6">
          {t('common.errorIdLabel', { id: errorId })}
        </p>

        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={resetErrorBoundary}>
            <RefreshCw className="h-4 w-4 me-2" />
            {t('common.tryAgain')}
          </Button>
          <Button onClick={() => router.push('/admin')}>
            <Home className="h-4 w-4 me-2" />
            {t('common.goDashboard')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
