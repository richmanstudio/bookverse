import client from './client'
import type { Review } from '../types'

export const reviewsApi = {
  create: (data: { book_id: string; content: string; rating: number }) =>
    client.post<Review>('/api/reviews/', data).then((r) => r.data),

  list: (params: { book_id?: string; user_id?: string; page?: number }) =>
    client.get<Review[]>('/api/reviews/', { params }).then((r) => r.data),

  delete: (reviewId: string) =>
    client.delete(`/api/reviews/${reviewId}`).then((r) => r.data),

  like: (reviewId: string) =>
    client.post(`/api/reviews/${reviewId}/like`).then((r) => r.data),

  unlike: (reviewId: string) =>
    client.delete(`/api/reviews/${reviewId}/like`).then((r) => r.data),
}
