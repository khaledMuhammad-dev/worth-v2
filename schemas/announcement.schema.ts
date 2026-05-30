import { z } from 'zod'

export const announcementSchema = z.object({
  messageEN:   z.string().min(1, 'Message required').max(200),
  messageAR:   z.string().min(1, 'Arabic message required').max(200),
  emoji:       z.string().max(4).default(''),
  bgColor:     z.string().default('#F97316'),
  textColor:   z.string().default('#FFFFFF'),
  linkUrl:     z.string().optional(),
  linkLabelEN: z.string().max(50).default(''),
  linkLabelAR: z.string().max(50).default(''),
  isActive:    z.boolean().default(true),
  startDate:   z.string().optional(),
  expiryDate:  z.string().optional(),
  priority:    z.number().int().min(0).default(0),
})

export type AnnouncementFormValues = z.infer<typeof announcementSchema>

export interface Announcement extends AnnouncementFormValues {
  id:        string
  createdAt: string
  updatedAt: string
  createdBy: string
}
