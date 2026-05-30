import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import type { BlogMeta } from '@/schemas/blog.schema'
import type { Announcement } from '@/schemas/announcement.schema'
import type { NavigationContent } from '@/schemas/content/navigation.schema'
import type { TeamMember } from '@/schemas/team.schema'
import type { Brand } from '@/schemas/brand.schema'
import type { WorkProject } from '@/schemas/work-project.schema'

export async function getContentData<T>(page: string): Promise<T | null> {
  const doc = await adminDb.collection(COLLECTIONS.CONTENT).doc(page).get()
  if (!doc.exists) return null
  return doc.data() as T
}

export async function getBlogMeta(): Promise<BlogMeta[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.BLOG_META).get()
  const now = new Date()

  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      slug: doc.id,
      ...doc.data(),
    }) as BlogMeta)
    .filter((post) => {
      if (post.status === 'draft') return false
      if (post.status === 'scheduled') {
        if (!post.publishedAt) return false
        return new Date(post.publishedAt) <= now
      }
      return post.status === 'published'
    })
    .sort((a, b) => (b.publishedAt ?? b.updatedAt ?? '').localeCompare(a.publishedAt ?? a.updatedAt ?? ''))
}

export async function getBlogPost(slug: string): Promise<string | null> {
  const doc = await adminDb.collection(COLLECTIONS.BLOG_POSTS).doc(slug).get()
  if (!doc.exists) return null
  return (doc.data()?.content as string) ?? ''
}

export async function getBlogPostSlugs(): Promise<string[]> {
  const posts = await getBlogMeta()
  return posts.map((p) => p.slug ?? p.id)
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const snapshot = await adminDb
    .collection(COLLECTIONS.ANNOUNCEMENTS)
    .where('isActive', '==', true)
    .get()

  const now = new Date().toISOString()

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as Announcement)
    .filter((a) => {
      if (a.startDate && a.startDate > now) return false
      if (a.expiryDate && a.expiryDate < now) return false
      return true
    })
    .sort((a, b) => a.priority - b.priority)
}

export async function getNavigation(): Promise<NavigationContent | null> {
  return getContentData<NavigationContent>('navigation')
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.TEAM).get()
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() } as TeamMember))
    .filter((m) => m.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function getBrands(): Promise<Brand[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.BRANDS).get()
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() } as Brand))
    .filter((b) => b.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function getWorkProjects(activeOnly = true): Promise<WorkProject[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.WORK_PROJECTS).get()
  return snapshot.docs
    .map((d) => ({ slug: d.id, ...d.data() } as WorkProject))
    .filter((p) => !activeOnly || p.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function getWorkProject(slug: string): Promise<WorkProject | null> {
  const doc = await adminDb.collection(COLLECTIONS.WORK_PROJECTS).doc(slug).get()
  if (!doc.exists) return null
  return { slug: doc.id, ...doc.data() } as WorkProject
}

export async function getWorkProjectSlugs(): Promise<string[]> {
  const projects = await getWorkProjects(true)
  return projects.map((p) => p.slug)
}
