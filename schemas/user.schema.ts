import { z } from 'zod'

export const createUserSchema = z.object({
  email:       z.string().email('Invalid email address'),
  displayName: z.string().min(2, 'Name must be at least 2 characters').max(80),
  role:        z.enum(['super_admin', 'admin', 'editor', 'viewer']),
  isActive:    z.boolean(),
  photoURL:    z.string().url().optional().or(z.literal('')),
})

export const updateUserSchema = z.object({
  displayName: z.string().min(2).max(80).optional(),
  role:        z.enum(['super_admin', 'admin', 'editor', 'viewer']).optional(),
  isActive:    z.boolean().optional(),
  photoURL:    z.string().url().optional().or(z.literal('')),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
