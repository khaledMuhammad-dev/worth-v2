import { z } from 'zod'

export const galleryItemSchema = z.object({
  id:        z.string(),
  type:      z.enum(['image', 'video']),
  url:       z.string().url('Must be a valid URL'),
  captionEN: z.string().max(200).optional(),
  captionAR: z.string().max(200).optional(),
  order:     z.number().int().default(0),
})

export const workProjectSchema = z.object({
  slug:         z.string().min(1).regex(/^[a-z0-9-]+$/, 'Lowercase, numbers, hyphens only'),
  titleEN:      z.string().min(1).max(120),
  titleAR:      z.string().min(1).max(120),
  summaryEN:    z.string().min(1).max(300),
  summaryAR:    z.string().min(1).max(300),
  thumbnailUrl: z.string().url('Must be a valid URL'),
  tags:         z.array(z.string()).min(1, 'At least one tag required'),
  industryEN:   z.string().min(1),
  industryAR:   z.string().min(1),
  year:         z.string().min(4).max(4),
  featured:     z.boolean().default(false),
  isActive:     z.boolean().default(true),
  order:        z.number().int().default(0),
  challengeEN:  z.string().min(1),
  challengeAR:  z.string().min(1),
  solutionEN:   z.string().min(1),
  solutionAR:   z.string().min(1),
  resultsEN:    z.array(z.string().min(1)).min(1),
  resultsAR:    z.array(z.string().min(1)).min(1),
  gallery:      z.array(galleryItemSchema).default([]),
  metaTitleEN:  z.string().max(60).optional(),
  metaTitleAR:  z.string().max(60).optional(),
  metaDescEN:   z.string().max(160).optional(),
  metaDescAR:   z.string().max(160).optional(),
})

export type WorkProjectInput = z.infer<typeof workProjectSchema>
export type GalleryItem = z.infer<typeof galleryItemSchema>

export interface WorkProject extends WorkProjectInput {
  createdAt: string
  updatedAt: string
}
