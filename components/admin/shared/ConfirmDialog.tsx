'use client'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface ConfirmDialogProps {
  open:        boolean
  onOpenChange: (open: boolean) => void
  title?:       string
  description?: string
  confirmLabel?: string
  cancelLabel?:  string
  variant?:      'default' | 'destructive'
  isLoading?:    boolean
  onConfirm:     () => void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'destructive',
  isLoading,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useTranslation('admin')

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? t('common.confirmDelete')}</AlertDialogTitle>
          <AlertDialogDescription>
            {description ?? t('common.confirmDeleteDesc')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>
            {cancelLabel ?? t('common.cancel')}
          </AlertDialogCancel>
          <Button
            variant={variant === 'destructive' ? 'default' : 'default'}
            className={variant === 'destructive' ? 'bg-red-600 hover:bg-red-700' : ''}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('common.deleting')}</>
            ) : (
              confirmLabel ?? t('common.confirm')
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
