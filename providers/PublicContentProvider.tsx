'use client'

import { createContext, useContext } from 'react'
import type { NavigationContent } from '@/schemas/content/navigation.schema'
import type { Announcement } from '@/schemas/announcement.schema'

interface PublicContentContextValue {
  navigation:    NavigationContent | null
  announcements: Announcement[]
  pageContent:   Record<string, unknown> | null
}

const PublicContentContext = createContext<PublicContentContextValue>({
  navigation:    null,
  announcements: [],
  pageContent:   null,
})

export function PublicContentProvider({
  children,
  navigation = null,
  announcements = [],
  pageContent = null,
}: {
  children: React.ReactNode
  navigation?:    NavigationContent | null
  announcements?: Announcement[]
  pageContent?:   Record<string, unknown> | null
}) {
  return (
    <PublicContentContext.Provider value={{ navigation, announcements, pageContent }}>
      {children}
    </PublicContentContext.Provider>
  )
}

export function PageContentProvider({
  children,
  pageContent,
}: {
  children: React.ReactNode
  pageContent: Record<string, unknown> | null
}) {
  const parent = useContext(PublicContentContext)
  return (
    <PublicContentContext.Provider value={{ ...parent, pageContent }}>
      {children}
    </PublicContentContext.Provider>
  )
}

export function usePublicContent() {
  return useContext(PublicContentContext)
}

export function usePageContent<T extends object>(): T | null {
  const { pageContent } = useContext(PublicContentContext)
  return pageContent as T | null
}
