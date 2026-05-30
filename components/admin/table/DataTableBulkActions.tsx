'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'

export interface BulkAction {
  label:          string
  onClick:        () => void
  isDestructive?: boolean
  icon?:          React.ElementType
  disabled?:      boolean
}

export function filterBulkActions(
  actions: (BulkAction | false | null | undefined)[]
): BulkAction[] {
  return actions.filter((a): a is BulkAction => !!a)
}

interface DataTableBulkActionsProps {
  selectedCount: number
  actions:       BulkAction[]
  onClear:       () => void
}

export function DataTableBulkActions({ selectedCount, actions, onClear }: DataTableBulkActionsProps) {
  const { t } = useTranslation('admin')

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
          className="flex items-center gap-3 px-4 py-2 rounded-xl bg-primary/10 dark:bg-sop-purple/10 border border-primary/20 dark:border-sop-purple/20 mb-3"
        >
          <span className="text-sm font-medium dark:text-sop-foreground">
            {t('common.selected', { count: selectedCount })}
          </span>

          <div className="flex items-center gap-2 ms-auto">
            {actions.map((action, i) => {
              const Icon = action.icon
              return (
                <Button
                  key={i}
                  size="sm"
                  variant="secondary"
                  onClick={action.onClick}
                  disabled={action.disabled}
                  className={action.isDestructive ? 'bg-red-600 hover:bg-red-700 text-white border-red-600' : ''}
                >
                  {Icon && <Icon className="h-3.5 w-3.5 me-1.5" />}
                  {action.label}
                </Button>
              )
            })}

            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClear}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
