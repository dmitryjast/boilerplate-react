import { z } from 'zod'

export const profileSchema = z.object({
    name: z.string().trim().min(2, 'Username must be at least 2 characters'),
    firstName: z.string().trim().max(50, 'First name must be at most 50 characters'),
    lastName: z.string().trim().max(50, 'Last name must be at most 50 characters'),
})

export type ProfileFormData = z.infer<typeof profileSchema>
