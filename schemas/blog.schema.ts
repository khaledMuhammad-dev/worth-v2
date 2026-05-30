import { z } from 'zod'

export const blogSchema = z.object({
  titleEN:     z.string().min(1, 'Title required').max(100),
  titleAR:     z.string().min(1, 'Arabic title required').max(100),
  slug:        z.string().min(1).regex(/^[a-z0-9-]+$/, 'Lowercase, numbers, hyphens only'),
  excerptEN:   z.string().max(160).optional().default(''),
  excerptAR:   z.string().max(160).optional().default(''),
  coverUrl:    z.string().url().optional().or(z.literal('')),
  author:      z.string().min(1, 'Author required'),
  tags:        z.array(z.string()).default([]),
  status:      z.enum(['draft', 'published', 'scheduled']),
  publishedAt: z.string().optional(),
  metaTitleEN: z.string().max(60).optional().default(''),
  metaTitleAR: z.string().max(60).optional().default(''),
  metaDescEN:  z.string().max(160).optional().default(''),
  metaDescAR:  z.string().max(160).optional().default(''),
  ogImageUrl:  z.string().url().optional().or(z.literal('')),
}).refine(
  (d) => d.status !== 'scheduled' || !!d.publishedAt,
  { message: 'Publish date required for scheduled posts', path: ['publishedAt'] }
)

export type BlogFormValues = z.infer<typeof blogSchema>

export interface BlogMeta extends BlogFormValues {
  id:        string
  createdAt: string
  updatedAt: string
  wordCount: number
}
