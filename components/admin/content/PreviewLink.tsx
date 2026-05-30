import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'

interface PreviewLinkProps {
  href: string
}

export function PreviewLink({ href }: PreviewLinkProps) {
  const { t } = useTranslation('admin')

  return (
    <Button variant="outline" size="sm" asChild>
      <Link href={href} target="_blank" rel="noopener noreferrer">
        <ExternalLink className="h-3.5 w-3.5 me-1.5" />
        {t('common.viewOnSite')}
      </Link>
    </Button>
  )
}
