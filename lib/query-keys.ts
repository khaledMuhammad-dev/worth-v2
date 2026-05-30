export const queryKeys = {
  users: {
    all:    ['users'] as const,
    lists:  () => ['users', 'list'] as const,
    list:   (f: Record<string, unknown>) => ['users', 'list', f] as const,
    detail: (uid: string) => ['users', 'detail', uid] as const,
  },
  roles: {
    all:  ['roles'] as const,
    list: () => ['roles', 'list'] as const,
  },
  content: {
    all:  ['content'] as const,
    page: (p: string) => ['content', p] as const,
  },
  blog: {
    all:       ['blog'] as const,
    list:      (f?: Record<string, unknown>) => ['blog', 'list', f ?? {}] as const,
    detail:    (slug: string) => ['blog', 'detail', slug] as const,
    revisions: (slug: string) => ['blog', 'revisions', slug] as const,
  },
  announcements: {
    all:  ['announcements'] as const,
    list: (f?: Record<string, unknown>) => ['announcements', 'list', f ?? {}] as const,
  },
  activity: {
    all:  ['activity'] as const,
    list: (f?: Record<string, unknown>) => ['activity', 'list', f ?? {}] as const,
  },
  presence: {
    all:  ['presence'] as const,
    list: () => ['presence', 'list'] as const,
  },
  media: {
    all:  ['media'] as const,
    list: () => ['media', 'list'] as const,
  },
  notifications: {
    all:  ['notifications'] as const,
    list: () => ['notifications', 'list'] as const,
  },
  team: {
    all:  ['team'] as const,
    list: () => ['team', 'list'] as const,
  },
  brands: {
    all:  ['brands'] as const,
    list: () => ['brands', 'list'] as const,
  },
  workProjects: {
    all:    ['workProjects'] as const,
    list:   () => ['workProjects', 'list'] as const,
    detail: (slug: string) => ['workProjects', 'detail', slug] as const,
  },
  contacts: {
    all:  ['contacts'] as const,
    list: (f?: Record<string, unknown>) => ['contacts', 'list', f ?? {}] as const,
    detail: (id: string) => ['contacts', 'detail', id] as const,
  },
} as const
