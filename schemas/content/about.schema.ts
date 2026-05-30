import { z } from 'zod'

export const aboutSchema = z.object({
  heroTitleEN:      z.string().max(120).default(''),
  heroTitleAR:      z.string().max(120).default(''),
  heroAccentWordEN: z.string().max(40).default(''),
  heroAccentWordAR: z.string().max(40).default(''),
  heroSubtitleEN:   z.string().max(300).default(''),
  heroSubtitleAR:   z.string().max(300).default(''),
  whoWeAreTitleEN:  z.string().max(120).default(''),
  whoWeAreTitleAR:  z.string().max(120).default(''),
  whoWeAreTextEN:   z.string().max(1000).default(''),
  whoWeAreTextAR:   z.string().max(1000).default(''),
  philosophyTitleEN: z.string().max(120).default(''),
  philosophyTitleAR: z.string().max(120).default(''),
  philosophyTextEN:  z.string().max(1000).default(''),
  philosophyTextAR:  z.string().max(1000).default(''),
  metaTitleEN:      z.string().max(60).default(''),
  metaTitleAR:      z.string().max(60).default(''),
  metaDescEN:       z.string().max(160).default(''),
  metaDescAR:       z.string().max(160).default(''),
  ogImageUrl:       z.string().default(''),
})

export type AboutContent = z.infer<typeof aboutSchema>
