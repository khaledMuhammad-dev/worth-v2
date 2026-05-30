import { z } from 'zod'

export const updateRolePermissionsSchema = z.object({
  roleId:      z.string(),
  permissions: z.array(z.string()),
})

export type UpdateRolePermissionsInput = z.infer<typeof updateRolePermissionsSchema>
