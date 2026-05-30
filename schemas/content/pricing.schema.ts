import { z } from 'zod'

const currencyEntrySchema = z.object({
  symbol:    z.string().min(1).max(5),
  rate:      z.number().positive('Rate must be positive'),
  isDefault: z.boolean().default(false),
  isActive:  z.boolean().default(true),
})

export const packageSchema = z.object({
  id:            z.string().min(1),
  nameEN:        z.string().min(1).max(80),
  nameAR:        z.string().min(1).max(80),
  badgeEN:       z.string().max(40).optional(),
  badgeAR:       z.string().max(40).optional(),
  descriptionEN: z.string().min(1).max(300),
  descriptionAR: z.string().min(1).max(300),
  basePrice:     z.number().positive('Price must be positive'),
  billingEN:     z.string().min(1).max(50),
  billingAR:     z.string().min(1).max(50),
  deliveryEN:    z.string().max(80).optional(),
  deliveryAR:    z.string().max(80).optional(),
  featured:      z.boolean().default(false),
  isActive:      z.boolean().default(true),
  order:         z.number().int().default(0),
  featuresEN:    z.array(z.string().min(1)).min(1, 'At least one feature required'),
  featuresAR:    z.array(z.string().min(1)).min(1, 'مطلوب ميزة واحدة على الأقل'),
  excludedEN:    z.array(z.string()).default([]),
  excludedAR:    z.array(z.string()).default([]),
  ctaLabelEN:    z.string().default('Get Started'),
  ctaLabelAR:    z.string().default('ابدأ الآن'),
  ctaHref:       z.string().default('/contact'),
  color:         z.string().optional(),
})

export const pricingSchema = z.object({
  hero: z.object({
    headingEN:    z.string().min(1),
    headingAR:    z.string().min(1),
    accentWordEN: z.string().min(1),
    accentWordAR: z.string().min(1),
    subheadingEN: z.string().min(1),
    subheadingAR: z.string().min(1),
  }),
  currencies: z.record(z.string(), currencyEntrySchema).refine(
    (obj) => Object.values(obj).filter((c) => c.isDefault).length === 1,
    'Exactly one currency must be set as default'
  ),
  packages: z.array(packageSchema).min(1),
  faq: z.array(z.object({
    id:         z.string(),
    questionEN: z.string().min(1),
    questionAR: z.string().min(1),
    answerEN:   z.string().min(1),
    answerAR:   z.string().min(1),
  })),
  note:    z.object({ EN: z.string(), AR: z.string() }),
  ctaHref: z.string().default('/contact'),
  metaTitleEN: z.string().max(60).default(''),
  metaTitleAR: z.string().max(60).default(''),
  metaDescEN:  z.string().max(160).default(''),
  metaDescAR:  z.string().max(160).default(''),
  ogImageUrl:  z.string().default(''),
})

export type PricingInput = z.infer<typeof pricingSchema>
export type PricingPackage = z.infer<typeof packageSchema>
export type PricingContent = PricingInput

export const currencyFormSchema = z.object({
  code:      z.string().min(2).max(5).toUpperCase(),
  symbol:    z.string().min(1).max(5),
  rate:      z.number().positive('Rate must be positive'),
  isDefault: z.boolean().default(false),
  isActive:  z.boolean().default(true),
})

export type CurrencyFormInput = z.infer<typeof currencyFormSchema>
