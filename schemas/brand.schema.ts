import { z } from 'zod'

export const brandSchema = z.object({
  name:       z.string().min(1, 'Brand name required').max(80),
  logoUrl:    z.string().url('Must be a valid URL'),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  order:      z.number().int().default(0),
  isActive:   z.boolean().default(true),
})

export type BrandInput = z.infer<typeof brandSchema>

export interface Brand extends BrandInput {
  id: string
}
