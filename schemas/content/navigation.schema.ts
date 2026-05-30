import { z } from 'zod'

const navItemSchema = z.object({
  labelEN: z.string().max(50).default(''),
  labelAR: z.string().max(50).default(''),
  href:    z.string().default(''),
})

export const navigationSchema = z.object({
  items:       z.array(navItemSchema).default([]),
  ctaLabelEN:  z.string().max(50).default(''),
  ctaLabelAR:  z.string().max(50).default(''),
  ctaUrl:      z.string().default(''),
})

export type NavigationContent = z.infer<typeof navigationSchema>
