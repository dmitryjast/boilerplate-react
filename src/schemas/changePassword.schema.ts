import { z } from 'zod'

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    logoutOtherDevices: z.boolean(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
}).refine((data) => !data.currentPassword || data.newPassword !== data.currentPassword, {
    message: 'New password must be different from the current one',
    path: ['newPassword']
})

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
