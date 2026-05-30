'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRolesQuery } from '@/hooks/queries/useRolesQuery'
import { useUpdateRolePerms } from '@/hooks/mutations/useUpdateRolePerms'
import { useCan } from '@/hooks/useCan'
import { PERMISSION_GROUPS, ALL_PERMISSIONS, PERMISSIONS } from '@/lib/rbac/permissions'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Loader2, Save } from 'lucide-react'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'

const EDITABLE_ROLES = ['admin', 'editor', 'viewer']

export default function RolesPage() {
  const { t } = useTranslation('admin')
  const canUpdate = useCan(PERMISSIONS.ROLES_UPDATE)
  const { data, isLoading } = useRolesQuery()
  const updatePerms = useUpdateRolePerms()

  const [pendingChanges, setPendingChanges] = useState<Record<string, Set<string>>>({})

  function getEffectivePerms(roleId: string): Set<string> {
    const base = data?.roles?.find((r: { id: string; permissions: string[] }) => r.id === roleId)?.permissions ?? []
    const pending = pendingChanges[roleId]
    if (!pending) return new Set(base)
    return pending
  }

  function togglePerm(roleId: string, permission: string) {
    if (!canUpdate) return
    const current = getEffectivePerms(roleId)
    const updated = new Set(current)
    if (updated.has(permission)) { updated.delete(permission) } else { updated.add(permission) }
    setPendingChanges(prev => ({ ...prev, [roleId]: updated }))
  }

  function saveRole(roleId: string) {
    const perms = Array.from(getEffectivePerms(roleId))
    updatePerms.mutate({ roleId, permissions: perms }, {
      onSuccess: () => {
        setPendingChanges(prev => { const n = { ...prev }; delete n[roleId]; return n })
      },
    })
  }

  const totalPending = Object.values(pendingChanges).reduce((s, v) => s + v.size, 0)

  if (isLoading) return <PageLoadingSkeleton />

  return (
    <div>
      <PageHeader title={t('roles.title')} />

      <div className="space-y-6">
        {EDITABLE_ROLES.map((roleId) => {
          const role = data?.roles?.find((r: { id: string }) => r.id === roleId)
          if (!role) return null
          const effectivePerms = getEffectivePerms(roleId)
          const hasPending = !!pendingChanges[roleId]

          return (
            <Card key={roleId} className="p-6 dark:bg-sop-surface dark:border-sop-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold capitalize dark:text-sop-foreground">
                    {(role as { name: string }).name}
                  </h2>
                  {hasPending && (
                    <Badge variant="secondary" className="text-xs">
                      {Object.keys(pendingChanges).length} pending
                    </Badge>
                  )}
                </div>
                {hasPending && canUpdate && (
                  <Button
                    size="sm"
                    onClick={() => saveRole(roleId)}
                    disabled={updatePerms.isPending}
                  >
                    {updatePerms.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <><Save className="h-4 w-4 me-1.5" />{t('roles.saveChanges')}</>
                    )}
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                  <div key={group}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-sop-muted mb-2">
                      {group}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {perms.map((perm) => {
                        const checked = effectivePerms.has(perm)
                        const action  = perm.split(':')[2]
                        return (
                          <div key={perm} className="flex items-center gap-2">
                            <Switch
                              checked={checked}
                              onCheckedChange={() => togglePerm(roleId, perm)}
                              id={`${roleId}-${perm}`}
                              disabled={!canUpdate}
                            />
                            <label
                              htmlFor={`${roleId}-${perm}`}
                              className="text-xs capitalize cursor-pointer dark:text-sop-foreground"
                            >
                              {action}
                            </label>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )
        })}

        {/* Super Admin - read-only */}
        <Card className="p-6 dark:bg-sop-surface dark:border-sop-border opacity-75">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold dark:text-sop-foreground">Super Admin</h2>
            <Badge>All permissions (locked)</Badge>
          </div>
          <p className="text-sm text-muted-foreground dark:text-sop-muted">
            Super Admin has all permissions and cannot be restricted.
          </p>
        </Card>
      </div>
    </div>
  )
}
