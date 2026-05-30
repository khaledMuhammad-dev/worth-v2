import 'server-only'
import { revalidatePath } from 'next/cache'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'

const PUBLIC_PATHS = [
  '/',
  '/about',
  '/services',
  '/pricing',
  '/work',
  '/insights',
  '/contact',
] as const

export function revalidateAllPublic() {
  for (const path of PUBLIC_PATHS) {
    revalidatePath(path)
  }
}

export async function revalidateContent(page: string) {
  switch (page) {
    case 'home':
      revalidatePath('/')
      break
    case 'about':
      revalidatePath('/about')
      break
    case 'services':
      revalidatePath('/services')
      break
    case 'pricing':
      revalidatePath('/pricing')
      break
    case 'work':
      await revalidateWorkProjects()
      break
    case 'contact':
      revalidatePath('/contact')
      break
    case 'navigation':
    case 'settings':
      revalidateAllPublic()
      break
    default:
      break
  }
}

export function revalidateTeam() {
  revalidatePath('/about')
}

export function revalidateBrands() {
  revalidatePath('/about')
  revalidatePath('/')
}

export async function revalidateWorkProjects(slug?: string) {
  revalidatePath('/work')
  if (slug) {
    revalidatePath(`/work/${slug}`)
    return
  }
  try {
    const snapshot = await adminDb.collection(COLLECTIONS.WORK_PROJECTS).get()
    for (const doc of snapshot.docs) {
      revalidatePath(`/work/${doc.id}`)
    }
  } catch {
    // ignore
  }
}

export function revalidateBlogIndex() {
  revalidatePath('/insights')
}

export function revalidateBlogPost(slug: string) {
  revalidatePath('/insights')
  revalidatePath(`/insights/${slug}`)
}

export function revalidateAnnouncements() {
  revalidateAllPublic()
}

export async function revalidateBlogBulk(slugs: string[]) {
  revalidatePath('/insights')
  for (const slug of slugs) {
    revalidatePath(`/insights/${slug}`)
  }
}
