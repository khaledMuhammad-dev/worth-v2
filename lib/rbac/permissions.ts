export const PERMISSIONS = {
  // Users
  USERS_VIEW:       'users:all:view',
  USERS_CREATE:     'users:all:create',
  USERS_UPDATE:     'users:all:update',
  USERS_DELETE:     'users:all:delete',

  // Roles
  ROLES_VIEW:       'roles:all:view',
  ROLES_UPDATE:     'roles:all:update',

  // Content
  CONTENT_HOME_VIEW:       'content:home:view',
  CONTENT_HOME_EDIT:       'content:home:edit',
  CONTENT_ABOUT_VIEW:      'content:about:view',
  CONTENT_ABOUT_EDIT:      'content:about:edit',
  CONTENT_SERVICES_VIEW:   'content:services:view',
  CONTENT_SERVICES_EDIT:   'content:services:edit',
  CONTENT_PRICING_VIEW:    'content:pricing:view',
  CONTENT_PRICING_EDIT:    'content:pricing:edit',
  CONTENT_WORK_VIEW:       'content:work:view',
  CONTENT_WORK_EDIT:       'content:work:edit',
  CONTENT_CONTACT_VIEW:    'content:contact:view',
  CONTENT_CONTACT_EDIT:    'content:contact:edit',
  CONTENT_NAV_VIEW:        'content:navigation:view',
  CONTENT_NAV_EDIT:        'content:navigation:edit',

  // Blog
  BLOG_VIEW:        'blog:all:view',
  BLOG_CREATE:      'blog:all:create',
  BLOG_UPDATE:      'blog:all:update',
  BLOG_DELETE:      'blog:all:delete',
  BLOG_PUBLISH:     'blog:all:publish',

  // Announcements
  ANNOUNCEMENTS_VIEW:    'announcements:all:view',
  ANNOUNCEMENTS_CREATE:  'announcements:all:create',
  ANNOUNCEMENTS_UPDATE:  'announcements:all:update',
  ANNOUNCEMENTS_DELETE:  'announcements:all:delete',

  // Media
  MEDIA_VIEW:       'media:all:view',
  MEDIA_CREATE:     'media:all:create',
  MEDIA_DELETE:     'media:all:delete',

  // Activity
  ACTIVITY_VIEW:    'activity:all:view',
  ACTIVITY_DELETE:  'activity:all:delete',

  // Settings
  SETTINGS_VIEW:    'settings:all:view',
  SETTINGS_EDIT:    'settings:all:edit',

  // Backup
  BACKUP_VIEW:      'backup:all:view',
  BACKUP_EXPORT:    'backup:all:export',
} as const

export type PermissionKey = typeof PERMISSIONS[keyof typeof PERMISSIONS]

export const ALL_PERMISSIONS: PermissionKey[] = Object.values(PERMISSIONS)

export const PERMISSION_GROUPS: Record<string, PermissionKey[]> = {
  Users:         [PERMISSIONS.USERS_VIEW, PERMISSIONS.USERS_CREATE, PERMISSIONS.USERS_UPDATE, PERMISSIONS.USERS_DELETE],
  Roles:         [PERMISSIONS.ROLES_VIEW, PERMISSIONS.ROLES_UPDATE],
  'Content — Home':     [PERMISSIONS.CONTENT_HOME_VIEW, PERMISSIONS.CONTENT_HOME_EDIT],
  'Content — About':    [PERMISSIONS.CONTENT_ABOUT_VIEW, PERMISSIONS.CONTENT_ABOUT_EDIT],
  'Content — Services': [PERMISSIONS.CONTENT_SERVICES_VIEW, PERMISSIONS.CONTENT_SERVICES_EDIT],
  'Content — Pricing':  [PERMISSIONS.CONTENT_PRICING_VIEW, PERMISSIONS.CONTENT_PRICING_EDIT],
  'Content — Work':     [PERMISSIONS.CONTENT_WORK_VIEW, PERMISSIONS.CONTENT_WORK_EDIT],
  'Content — Contact':  [PERMISSIONS.CONTENT_CONTACT_VIEW, PERMISSIONS.CONTENT_CONTACT_EDIT],
  'Content — Nav':      [PERMISSIONS.CONTENT_NAV_VIEW, PERMISSIONS.CONTENT_NAV_EDIT],
  Blog:          [PERMISSIONS.BLOG_VIEW, PERMISSIONS.BLOG_CREATE, PERMISSIONS.BLOG_UPDATE, PERMISSIONS.BLOG_DELETE, PERMISSIONS.BLOG_PUBLISH],
  Announcements: [PERMISSIONS.ANNOUNCEMENTS_VIEW, PERMISSIONS.ANNOUNCEMENTS_CREATE, PERMISSIONS.ANNOUNCEMENTS_UPDATE, PERMISSIONS.ANNOUNCEMENTS_DELETE],
  Media:         [PERMISSIONS.MEDIA_VIEW, PERMISSIONS.MEDIA_CREATE, PERMISSIONS.MEDIA_DELETE],
  Activity:      [PERMISSIONS.ACTIVITY_VIEW, PERMISSIONS.ACTIVITY_DELETE],
  Settings:      [PERMISSIONS.SETTINGS_VIEW, PERMISSIONS.SETTINGS_EDIT],
  Backup:        [PERMISSIONS.BACKUP_VIEW, PERMISSIONS.BACKUP_EXPORT],
}
