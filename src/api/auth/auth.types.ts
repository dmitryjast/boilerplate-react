// Requests

export interface LoginRequest {
    email: string
    password: string
}

export interface RegisterRequest {
    name: string
    email: string
    password: string
}

export interface VerifyEmailRequest {
    userId: number
    tokenOrCode: string
}

export interface ForgotPasswordRequest {
    email: string
}

export interface ResetPasswordRequest {
    userId: number
    token: string
    newPassword: string
}

export interface ConfirmEmailChangeRequest {
    userId: number
    token: string
    logoutOtherDevices: boolean
}

export interface CancelEmailChangeRequest {
    userId: number
    token: string
}

export interface ChangePasswordRequest {
    currentPassword: string
    newPassword: string
    logoutOtherDevices: boolean
}

// Responses

export interface AuthResponse {
    accessToken: string
}

export interface MeResponse {
    id: number
    name: string
    email: string
    userRole: string
    firstName: string | null
    lastName: string | null
    userPicture: string | null
    verifiedAt: Date | null
    pendingEmail: string | null
    createdAt: Date
    updatedAt: Date
}
