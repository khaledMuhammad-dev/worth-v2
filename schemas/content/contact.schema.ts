import { z } from 'zod'

export const socialPlatformSchema = z.enum([
  'instagram',
  'linkedin',
  'twitter',
  'behance',
  'facebook',
  'youtube',
])

export const getInTouchSchema = z.object({
  headingEN: z.string().min(1, 'Heading required').max(80),
  headingAR: z.string().min(1, 'العنوان مطلوب').max(80),

  email: z.string().email('Must be a valid email address'),
  phone: z.string().min(1, 'Phone required').max(30),

  addressEN: z.string().min(1, 'English address required').max(200),
  addressAR: z.string().min(1, 'العنوان العربي مطلوب').max(200),

  workingHoursEN: z.string().min(1, 'Working hours required').max(100),
  workingHoursAR: z.string().min(1, 'ساعات العمل مطلوبة').max(100),

  mapEmbedUrl: z
    .string()
    .min(1, 'Map embed URL required')
    .refine(
      (v) =>
        v.includes('google.com/maps') ||
        v.includes('maps.google') ||
        v.includes('goo.gl/maps'),
      'Must be a valid Google Maps URL'
    ),

  mapDirectUrl: z
    .string()
    .url('Must be a valid URL')
    .refine(
      (v) =>
        v.includes('google.com/maps') ||
        v.includes('maps.google') ||
        v.includes('goo.gl'),
      'Must be a valid Google Maps link'
    ),

  mapLabelEN: z.string().min(1).max(50).default('Open in Maps'),
  mapLabelAR: z.string().min(1).max(50).default('فتح في الخرائط'),

  socials: z
    .array(
      z.object({
        platform: socialPlatformSchema,
        url: z.string().url('Must be a valid URL').or(z.literal('')),
      })
    )
    .default([]),
})

export const contactContentSchema = z.object({
  hero: z.object({
    headingEN:    z.string().min(1).max(120),
    headingAR:    z.string().min(1).max(120),
    accentWordEN: z.string().min(1).max(40),
    accentWordAR: z.string().min(1).max(40),
    subheadingEN: z.string().min(1).max(300),
    subheadingAR: z.string().min(1).max(300),
  }),
  getInTouch: getInTouchSchema,
  formFields: z.object({
    nameEN:    z.string().min(1),
    nameAR:    z.string().min(1),
    emailEN:   z.string().min(1),
    emailAR:   z.string().min(1),
    serviceEN: z.string().min(1),
    serviceAR: z.string().min(1),
    messageEN: z.string().min(1),
    messageAR: z.string().min(1),
    submitEN:  z.string().min(1),
    submitAR:  z.string().min(1),
  }),
  bookingUrl: z.string().url().optional().or(z.literal('')),
  seo: z.object({
    metaTitleEN: z.string().max(60).default(''),
    metaTitleAR: z.string().max(60).default(''),
    metaDescEN:  z.string().max(160).default(''),
    metaDescAR:  z.string().max(160).default(''),
    ogImageUrl:  z.string().default(''),
  }).optional(),
})

export type ContactContentInput = z.infer<typeof contactContentSchema>
export type ContactContent = ContactContentInput
export type GetInTouchInput = z.infer<typeof getInTouchSchema>

const MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3454.0!2d31.0!3d30.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzDCsDAwJzAwLjAiTiAzMcKwMDAnMDAuMCJF!5e0!3m2!1sen!2seg!4v1'

export const DEFAULT_CONTACT: ContactContentInput = {
  hero: {
    headingEN:    'Contact Us',
    headingAR:    'تواصل معنا',
    accentWordEN: 'Contact',
    accentWordAR: 'تواصل',
    subheadingEN: "Let's start a conversation about your next project.",
    subheadingAR: 'لنبدأ محادثة عن مشروعك القادم.',
  },
  getInTouch: {
    headingEN:      'Get in touch',
    headingAR:      'تواصل معنا',
    email:          'hello@worth.agency',
    phone:          '+20 100 000 0000',
    addressEN:      'Smart Village, Cairo, Egypt',
    addressAR:      'القرية الذكية، القاهرة، مصر',
    workingHoursEN: 'Sun – Thu, 9AM – 6PM EET',
    workingHoursAR: 'الأحد – الخميس، 9ص – 6م',
    mapEmbedUrl:    MAP_EMBED,
    mapDirectUrl:   'https://maps.google.com/?q=Smart+Village,Cairo,Egypt',
    mapLabelEN:     'Open in Maps',
    mapLabelAR:     'فتح في الخرائط',
    socials:        [],
  },
  formFields: {
    nameEN:    'Full Name',
    nameAR:    'الاسم الكامل',
    emailEN:   'Email Address',
    emailAR:   'البريد الإلكتروني',
    serviceEN: 'Package Interested In',
    serviceAR: 'الباقة المهتم بها',
    messageEN: 'Your Message',
    messageAR: 'رسالتك',
    submitEN:  'Send Message',
    submitAR:  'إرسال الرسالة',
  },
  bookingUrl: '',
  seo: {
    metaTitleEN: 'Contact Us',
    metaTitleAR: 'تواصل معنا',
    metaDescEN:  "Let's start a conversation about your next project.",
    metaDescAR:  'لنبدأ محادثة عن مشروعك القادم.',
    ogImageUrl:  '',
  },
}

/** Merge Firestore data (including legacy flat shape) into full contact content. */
export function mergeContactContent(raw: Record<string, unknown> | null | undefined): ContactContentInput {
  if (!raw) return DEFAULT_CONTACT

  const hasNested = raw.hero && typeof raw.hero === 'object'
  if (hasNested) {
    return contactContentSchema.parse({
      ...DEFAULT_CONTACT,
      ...raw,
      hero:       { ...DEFAULT_CONTACT.hero, ...(raw.hero as object) },
      getInTouch: { ...DEFAULT_CONTACT.getInTouch, ...(raw.getInTouch as object) },
      formFields: { ...DEFAULT_CONTACT.formFields, ...(raw.formFields as object) },
      seo:        { ...DEFAULT_CONTACT.seo, ...((raw.seo as object) ?? {}) },
    })
  }

  return contactContentSchema.parse({
    ...DEFAULT_CONTACT,
    hero: {
      headingEN:    (raw.heroTitleEN as string) || DEFAULT_CONTACT.hero.headingEN,
      headingAR:    (raw.heroTitleAR as string) || DEFAULT_CONTACT.hero.headingAR,
      accentWordEN: (raw.heroAccentWordEN as string) || DEFAULT_CONTACT.hero.accentWordEN,
      accentWordAR: (raw.heroAccentWordAR as string) || DEFAULT_CONTACT.hero.accentWordAR,
      subheadingEN: (raw.heroSubtitleEN as string) || DEFAULT_CONTACT.hero.subheadingEN,
      subheadingAR: (raw.heroSubtitleAR as string) || DEFAULT_CONTACT.hero.subheadingAR,
    },
    getInTouch: {
      ...DEFAULT_CONTACT.getInTouch,
      email:          (raw.emailAddress as string) || DEFAULT_CONTACT.getInTouch.email,
      phone:          (raw.phoneNumber as string) || DEFAULT_CONTACT.getInTouch.phone,
      addressEN:      (raw.addressEN as string) || DEFAULT_CONTACT.getInTouch.addressEN,
      addressAR:      (raw.addressAR as string) || DEFAULT_CONTACT.getInTouch.addressAR,
      workingHoursEN: (raw.officeHoursEN as string) || DEFAULT_CONTACT.getInTouch.workingHoursEN,
      workingHoursAR: (raw.officeHoursAR as string) || DEFAULT_CONTACT.getInTouch.workingHoursAR,
    },
    seo: {
      metaTitleEN: (raw.metaTitleEN as string) || DEFAULT_CONTACT.seo!.metaTitleEN,
      metaTitleAR: (raw.metaTitleAR as string) || DEFAULT_CONTACT.seo!.metaTitleAR,
      metaDescEN:  (raw.metaDescEN as string) || DEFAULT_CONTACT.seo!.metaDescEN,
      metaDescAR:  (raw.metaDescAR as string) || DEFAULT_CONTACT.seo!.metaDescAR,
      ogImageUrl:  (raw.ogImageUrl as string) || DEFAULT_CONTACT.seo!.ogImageUrl,
    },
  })
}

export function hasCmsContact(content: ContactContentInput | null | undefined): boolean {
  return Boolean(content?.getInTouch?.email?.trim())
}
