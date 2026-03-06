import client from './client'
import type { FeedEvent } from '../types'

interface FeedResponse {
  items: FeedEvent[]
  next_cursor: string | null
}

export const feedApi = {
  getFeed: (cursor?: string) =>
    client.get<FeedResponse>('/api/feed/', { params: cursor ? { cursor } : {} }).then((r) => r.data),

  getUserFeed: (userId: string, cursor?: string) =>
    client.get<FeedResponse>(`/api/feed/user/${userId}`, { params: cursor ? { cursor } : {} }).then((r) => r.data),
}
