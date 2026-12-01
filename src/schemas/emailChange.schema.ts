import { z } from 'zod'

export const emailChangeSchema = z.object({
    newEmail: z.string().trim().email('Invalid email address'),
    currentPassword: z.string().min(1, 'Enter your current password'),
})

export type EmailChangeFormData = z.infer<typeof emailChangeSchema>
