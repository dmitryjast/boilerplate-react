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

// Responses

export interface ChangeEmailResponse {
    message: string
    pendingEmail: string
}
