import { z } from 'zod'

export const homeHeroSchema = z.object({
  headingEN:        z.string().min(1, 'English heading required').max(120),
  headingAR:        z.string().min(1, 'Arabic heading required').max(120),
  accentWordEN:     z.string().min(1, 'English accent word required').max(40),
  accentWordAR:     z.string().min(1, 'Arabic accent word required').max(40),
  subheadingEN:     z.string().min(1).max(300),
  subheadingAR:     z.string().min(1).max(300),
  primaryCtaEN:     z.string().min(1).max(50),
  primaryCtaAR:     z.string().min(1).max(50),
  primaryCtaHref:   z.string().min(1),
  secondaryCtaEN:   z.string().min(1).max(50),
  secondaryCtaAR:   z.string().min(1).max(50),
  secondaryCtaHref: z.string().min(1),
  stats: z.array(z.object({
    value:   z.string().min(1),
    suffix:  z.string(),
    labelEN: z.string().min(1),
    labelAR: z.string().min(1),
  })).min(1),
}).refine(
  (d) => d.headingEN.toLowerCase().includes(d.accentWordEN.toLowerCase()),
  {
    message: 'Accent word must appear in the English heading',
    path: ['accentWordEN'],
  }
).refine(
  (d) => d.headingAR.includes(d.accentWordAR),
  {
    message: 'Accent word must appear in the Arabic heading',
    path: ['accentWordAR'],
  }
)

export const homeServicesSchema = z.object({
  headingEN:    z.string().min(1).max(80),
  headingAR:    z.string().min(1).max(80),
  accentWordEN: z.string().min(1).max(40),
  accentWordAR: z.string().min(1).max(40),
  items: z.array(z.object({
    id:            z.string().min(1),
    iconColor:     z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    titleEN:       z.string().min(1).max(80),
    titleAR:       z.string().min(1).max(80),
    descriptionEN: z.string().min(1).max(300),
    descriptionAR: z.string().min(1).max(300),
    href:          z.string().min(1),
  })).min(1),
})

export const homeProcessSchema = z.object({
  headingEN:    z.string().min(1).max(80),
  headingAR:    z.string().min(1).max(80),
  accentWordEN: z.string().min(1).max(40),
  accentWordAR: z.string().min(1).max(40),
  steps: z.array(z.object({
    number:        z.string().min(1),
    titleEN:       z.string().min(1).max(80),
    titleAR:       z.string().min(1).max(80),
    descriptionEN: z.string().min(1).max(300),
    descriptionAR: z.string().min(1).max(300),
  })).min(1).max(6),
})

export const homeTestimonialsSchema = z.object({
  headingEN:    z.string().min(1).max(80),
  headingAR:    z.string().min(1).max(80),
  accentWordEN: z.string().min(1).max(40),
  accentWordAR: z.string().min(1).max(40),
  items: z.array(z.object({
    id:        z.string().min(1),
    nameEN:    z.string().min(1).max(80),
    nameAR:    z.string().min(1).max(80),
    roleEN:    z.string().min(1).max(100),
    roleAR:    z.string().min(1).max(100),
    quoteEN:   z.string().min(1).max(500),
    quoteAR:   z.string().min(1).max(500),
    stars:     z.number().int().min(1).max(5),
    avatarUrl: z.string().url().optional().or(z.literal('')),
  })),
})

export const homeCtaSchema = z.object({
  headingEN:    z.string().min(1).max(120),
  headingAR:    z.string().min(1).max(120),
  accentWordEN: z.string().min(1).max(40),
  accentWordAR: z.string().min(1).max(40),
  buttonEN:     z.string().min(1).max(50),
  buttonAR:     z.string().min(1).max(50),
  buttonHref:   z.string().min(1),
})

export const homeSchema = z.object({
  hero:         homeHeroSchema,
  services:     homeServicesSchema,
  process:      homeProcessSchema,
  testimonials: homeTestimonialsSchema,
  cta:          homeCtaSchema,
  metaTitleEN:  z.string().max(60).default(''),
  metaTitleAR:  z.string().max(60).default(''),
  metaDescEN:   z.string().max(160).default(''),
  metaDescAR:   z.string().max(160).default(''),
  ogImageUrl:   z.string().default(''),
})

export type HomeInput = z.infer<typeof homeSchema>
export type HomeContent = HomeInput
