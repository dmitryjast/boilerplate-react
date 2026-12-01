// Requests

export interface UnsubscribeRequest {
    token: string
}

// Responses

export interface UnsubscribeInfoResponse {
    category: string
    email: string
}

export interface UnsubscribeResponse {
    category: string
    message: string
}
