import { ALL_PERMISSIONS, type PermissionKey } from './permissions'
import type { AdminRole } from './types'

export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRole, PermissionKey[]> = {
  super_admin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter(p => !p.startsWith('backup')),
  editor: [
    'blog:all:view', 'blog:all:create', 'blog:all:update',
    'content:home:view', 'content:home:edit',
    'content:about:view', 'content:about:edit',
    'content:services:view', 'content:services:edit',
    'content:pricing:view', 'content:pricing:edit',
    'content:work:view', 'content:work:edit',
    'content:contact:view', 'content:contact:edit',
    'content:navigation:view', 'content:navigation:edit',
    'media:all:view', 'media:all:create',
    'announcements:all:view', 'announcements:all:create', 'announcements:all:update',
  ],
  viewer: [
    'blog:all:view',
    'content:home:view', 'content:about:view', 'content:services:view',
    'content:pricing:view', 'content:work:view', 'content:contact:view',
    'content:navigation:view',
    'media:all:view',
    'announcements:all:view',
    'activity:all:view',
  ],
}
