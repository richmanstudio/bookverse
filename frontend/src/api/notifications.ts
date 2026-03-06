import client from './client'
import type { Notification } from '../types'

interface NotificationsResponse {
  items: Notification[]
  unread_count: number
}

export const notificationsApi = {
  getNotifications: (page = 1) =>
    client.get<NotificationsResponse>('/api/notifications/', { params: { page } }).then((r) => r.data),

  getUnreadCount: () =>
    client.get<{ count: number }>('/api/notifications/unread-count').then((r) => r.data),

  markAllRead: () =>
    client.patch('/api/notifications/read-all').then((r) => r.data),
}
