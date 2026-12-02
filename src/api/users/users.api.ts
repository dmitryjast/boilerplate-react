import api from "../axios"
import type { MeResponse } from '../auth/auth.types'
import type { UpdateMeRequest, ChangeEmailRequest, ChangeEmailResponse, DeleteMeRequest, NotificationPreferences, GetUsersParams, PaginatedResponse, UserListItem, AdminUser } from './users.types'
import type { UserRole } from '../auth/auth.types'

export const usersApi = {
    updateMe: (data: UpdateMeRequest) =>
        api.patch<MeResponse>('/users/me', data),

    requestEmailChange: (data: ChangeEmailRequest) =>
        api.post<ChangeEmailResponse>('/users/me/email', data),

    cancelEmailChange: () =>
        api.delete('/users/me/email'),

    deleteMe: (data: DeleteMeRequest) =>
        api.delete('/users/me', { data }),

    uploadPicture: (file: File) => {
        const formData = new FormData()
        formData.append('picture', file)
        return api.post<MeResponse>('/users/me/picture', formData)
    },

    removePicture: () =>
        api.delete<MeResponse>('/users/me/picture'),

    getNotifications: () =>
        api.get<NotificationPreferences>('/users/me/notifications'),

    updateNotifications: (data: Partial<NotificationPreferences>) =>
        api.patch<NotificationPreferences>('/users/me/notifications', data),

    getUsers: (params: GetUsersParams) =>
        api.get<PaginatedResponse<UserListItem>>('/users', { params }),

    getUser: (id: number) =>
        api.get<AdminUser>(`/users/${id}`),

    updateUser: (id: number, data: UpdateMeRequest) =>
        api.patch<AdminUser>(`/users/${id}`, data),

    changeUserRole: (id: number, role: UserRole) =>
        api.patch<AdminUser>(`/users/${id}/role`, { role }),

    verifyUser: (id: number) =>
        api.post<AdminUser>(`/users/${id}/verify`),

    unverifyUser: (id: number) =>
        api.delete<AdminUser>(`/users/${id}/verify`),

    deleteUser: (id: number) =>
        api.delete(`/users/${id}`),
}
