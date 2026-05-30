import { PERMISSIONS, type PermissionKey } from '@/lib/rbac/permissions'

/** Longest-prefix match: returns the VIEW (or CREATE for /new) permission required for a route. */
export function getRouteViewPermission(pathname: string): PermissionKey | null {
  if (pathname === '/admin' || pathname === '/admin/settings') return null

  const routes: Array<[prefix: string, permission: PermissionKey]> = [
    ['/admin/users/new',     PERMISSIONS.USERS_CREATE],
    ['/admin/users',         PERMISSIONS.USERS_VIEW],
    ['/admin/roles',         PERMISSIONS.ROLES_VIEW],
    ['/admin/activity',      PERMISSIONS.ACTIVITY_VIEW],
    ['/admin/content/home',  PERMISSIONS.CONTENT_HOME_VIEW],
    ['/admin/content/about/team', PERMISSIONS.CONTENT_ABOUT_VIEW],
    ['/admin/content/brands',     PERMISSIONS.CONTENT_ABOUT_VIEW],
    ['/admin/content/about', PERMISSIONS.CONTENT_ABOUT_VIEW],
    ['/admin/content/services', PERMISSIONS.CONTENT_SERVICES_VIEW],
    ['/admin/content/pricing',  PERMISSIONS.CONTENT_PRICING_VIEW],
    ['/admin/content/work/new', PERMISSIONS.CONTENT_WORK_EDIT],
    ['/admin/content/work',  PERMISSIONS.CONTENT_WORK_VIEW],
    ['/admin/content/contact', PERMISSIONS.CONTENT_CONTACT_VIEW],
    ['/admin/contacts',      PERMISSIONS.CONTENT_CONTACT_VIEW],
    ['/admin/content/navigation', PERMISSIONS.CONTENT_NAV_VIEW],
    ['/admin/blog/new',      PERMISSIONS.BLOG_CREATE],
    ['/admin/blog',          PERMISSIONS.BLOG_VIEW],
    ['/admin/media',         PERMISSIONS.MEDIA_VIEW],
    ['/admin/announcements', PERMISSIONS.ANNOUNCEMENTS_VIEW],
    ['/admin/backup',        PERMISSIONS.BACKUP_VIEW],
  ]

  const sorted = [...routes].sort((a, b) => b[0].length - a[0].length)
  for (const [prefix, permission] of sorted) {
    if (pathname === prefix || pathname.startsWith(prefix + '/')) {
      return permission
    }
  }

  return null
}
