import client from './client'
import type { Stats, Book } from '../types'

export const statsApi = {
  getMyStats: () =>
    client.get<Stats>('/api/stats/').then((r) => r.data),

  getUserStats: (username: string) =>
    client.get<Stats>(`/api/stats/${username}`).then((r) => r.data),

  getRecommendations: () =>
    client.get<Book[]>('/api/stats/recommendations').then((r) => r.data),
}
