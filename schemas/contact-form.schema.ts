import { z } from 'zod'

export type ContactFormValues = {
  mode: 'message' | 'call'
  name: string
  email: string
  phone: string
  packageId: string
  messageBody: string
  preferredDate: string
  preferredTime: string
  timezone: string
}

export function createContactFormSchema(t: (key: string) => string) {
  return z
    .object({
      mode:          z.enum(['message', 'call']),
      name:          z.string().min(2, t('contact.validation.nameMin')).max(80),
      email:         z.string().email(t('contact.validation.emailInvalid')),
      phone:         z.string(),
      packageId:     z.string(),
      messageBody:   z.string(),
      preferredDate: z.string(),
      preferredTime: z.string(),
      timezone:      z.string(),
    })
    .superRefine((data, ctx) => {
      if (data.mode === 'message') {
        if (data.messageBody.trim().length < 10) {
          ctx.addIssue({
            code:    z.ZodIssueCode.custom,
            path:    ['messageBody'],
            message: t('contact.validation.messageMin'),
          })
        }
      }

      if (data.mode === 'call') {
        if (!data.phone.trim()) {
          ctx.addIssue({
            code:    z.ZodIssueCode.custom,
            path:    ['phone'],
            message: t('contact.validation.phoneRequired'),
          })
        }
        if (!data.preferredDate.trim()) {
          ctx.addIssue({
            code:    z.ZodIssueCode.custom,
            path:    ['preferredDate'],
            message: t('contact.validation.dateRequired'),
          })
        }
        if (!data.preferredTime.trim()) {
          ctx.addIssue({
            code:    z.ZodIssueCode.custom,
            path:    ['preferredTime'],
            message: t('contact.validation.timeRequired'),
          })
        }
      }
    })
}

export function toContactSubmissionPayload(
  values: ContactFormValues,
  locale: 'en' | 'ar'
) {
  const base = {
    name:      values.name.trim(),
    email:     values.email.trim(),
    packageId: values.packageId.trim() || undefined,
    locale,
  }

  if (values.mode === 'message') {
    return {
      ...base,
      mode:        'message' as const,
      phone:       values.phone.trim() || undefined,
      messageBody: values.messageBody.trim(),
    }
  }

  return {
    ...base,
    mode:          'call' as const,
    phone:         values.phone.trim(),
    preferredDate: values.preferredDate,
    preferredTime: values.preferredTime,
    timezone:      values.timezone.trim() || undefined,
  }
}
