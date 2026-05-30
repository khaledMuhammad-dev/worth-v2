'use client'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

interface UnsavedChangesDialogProps {
  open:          boolean
  onStay:        () => void
  onDiscard:     () => void
}

export function UnsavedChangesDialog({ open, onStay, onDiscard }: UnsavedChangesDialogProps) {
  const { t } = useTranslation('admin')

  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('common.unsavedChanges')}</AlertDialogTitle>
          <AlertDialogDescription>{t('common.unsavedChangesDesc')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="secondary" onClick={onStay}>
            {t('common.stayOnPage')}
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
            onClick={onDiscard}
          >
            {t('common.discardChanges')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
