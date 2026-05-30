import { z } from 'zod'

export const teamMemberSchema = z.object({
  nameEN:   z.string().min(1, 'Name required').max(80),
  nameAR:   z.string().min(1, 'الاسم مطلوب').max(80),
  roleEN:   z.string().min(1, 'Role required').max(100),
  roleAR:   z.string().min(1, 'المسمى الوظيفي مطلوب').max(100),
  bioEN:    z.string().min(1, 'Bio required').max(500),
  bioAR:    z.string().min(1, 'النبذة مطلوبة').max(500),
  photoUrl: z.string().url('Must be a valid URL').or(z.literal('')),
  socialLinks: z.object({
    linkedin:  z.string().url().optional().or(z.literal('')),
    twitter:   z.string().url().optional().or(z.literal('')),
    instagram: z.string().url().optional().or(z.literal('')),
    behance:   z.string().url().optional().or(z.literal('')),
  }).default({}),
  isActive: z.boolean().default(true),
  order:    z.number().int().default(0),
})

export type TeamMemberInput = z.infer<typeof teamMemberSchema>

export interface TeamMember extends TeamMemberInput {
  id:        string
  createdAt: string
  updatedAt: string
}
