'use client'
import { useEffect } from 'react'
import { usePermissionsStore } from '@/stores/permissions.store'

export function PermissionsProvider({
  children,
  rolePermissions,
}: {
  children: React.ReactNode
  rolePermissions: Record<string, string[]>
}) {
  const setRolePermissions = usePermissionsStore((s) => s.setRolePermissions)

  useEffect(() => {
    setRolePermissions(rolePermissions)
  }, [rolePermissions, setRolePermissions])

  return <>{children}</>
}
