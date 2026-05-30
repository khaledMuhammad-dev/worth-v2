import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Admin — Worth', template: '%s | Admin — Worth' },
  robots: 'noindex,nofollow',
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
