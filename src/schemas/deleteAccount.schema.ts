import { z } from 'zod'

export const deleteAccountSchema = z.object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    confirmation: z.string().refine((value): boolean => value === 'DELETE', 'Type DELETE to confirm'),
})

export type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>
