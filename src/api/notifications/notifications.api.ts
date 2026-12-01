import api from "../axios"
import type { UnsubscribeRequest, UnsubscribeInfoResponse, UnsubscribeResponse } from './notifications.types'

export const notificationsApi = {
    getUnsubscribeInfo: (token: string) =>
        api.get<UnsubscribeInfoResponse>('/notifications/unsubscribe/info', { params: { token } }),

    unsubscribe: (data: UnsubscribeRequest) =>
        api.post<UnsubscribeResponse>('/notifications/unsubscribe', data),
}
