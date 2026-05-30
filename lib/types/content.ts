export type { HomeContent, HomeInput } from '@/schemas/content/home.schema'
export type { AboutContent } from '@/schemas/content/about.schema'
export type { ServicesContent } from '@/schemas/content/services.schema'
export type { PricingContent, PricingPackage } from '@/schemas/content/pricing.schema'
export type { WorkContent } from '@/schemas/content/work.schema'
export type { ContactContent } from '@/schemas/content/contact.schema'
export type { NavigationContent } from '@/schemas/content/navigation.schema'
export type { BlogMeta } from '@/schemas/blog.schema'
export type { Announcement } from '@/schemas/announcement.schema'
export type { TeamMember } from '@/schemas/team.schema'
export type { Brand } from '@/schemas/brand.schema'
export type { WorkProject } from '@/schemas/work-project.schema'
export type { ContactSubmission } from '@/schemas/contact-submission.schema'

/** Flat CMS fields shared by most content pages */
export interface PageHeroCms {
  heroTitleEN?:       string
  heroTitleAR?:       string
  heroAccentWordEN?:  string
  heroAccentWordAR?:  string
  heroSubtitleEN?:    string
  heroSubtitleAR?:    string
}
