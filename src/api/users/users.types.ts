import type { UserRole } from '../auth/auth.types'

// Requests

export interface UpdateMeRequest {
    name?: string
    firstName?: string
    lastName?: string
}

export interface ChangeEmailRequest {
    newEmail: string
    currentPassword: string
}

export interface DeleteMeRequest {
    currentPassword: string
}

export type UsersSort = 'createdAt' | '-createdAt' | 'name' | '-name' | 'verified' | '-verified' | 'role' | '-role'

export interface GetUsersParams {
    page?: number
    limit?: number
    search?: string
    sort?: UsersSort
}

export interface NotificationPreferences {
    productUpdates: boolean
    tips: boolean
}

// Responses

export interface ChangeEmailResponse {
    message: string
    pendingEmail: string
}

export interface PaginatedResponse<T> {
    items: T[]
    total: number
    page: number
    limit: number
}

export interface UserListItem {
    id: number
    name: string
    email: string
    firstName: string | null
    lastName: string | null
    userPicture: string | null
    userRole: UserRole
    verifiedAt: string | null
    createdAt: string
}

export interface AdminUser extends UserListItem {
    updatedAt: string
}
