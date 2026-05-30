'use client'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface RowAction {
  label:      string
  onClick:    () => void
  icon?:      React.ElementType
  variant?:   'default' | 'destructive'
  separator?: boolean
  disabled?:  boolean
}

export function filterRowActions(
  actions: (RowAction | false | null | undefined)[]
): RowAction[] {
  return actions.filter((a): a is RowAction => !!a)
}

interface DataTableRowActionsProps {
  actions: RowAction[]
}

export function DataTableRowActions({ actions }: DataTableRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 data-[state=open]:bg-muted dark:data-[state=open]:bg-sop-hover"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {actions.map((action, i) => (
          <span key={i}>
            {action.separator && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onClick={(e) => { e.stopPropagation(); action.onClick() }}
              disabled={action.disabled}
              className={action.variant === 'destructive'
                ? 'text-red-600 dark:text-red-400 focus:text-red-600'
                : ''}
            >
              {action.icon && <action.icon className="h-4 w-4 me-2" />}
              {action.label}
            </DropdownMenuItem>
          </span>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
