import client from './client'
import type { Quote } from '../types'

export const quotesApi = {
  create: (data: { book_id: string; content: string; page_number?: number }) =>
    client.post<Quote>('/api/quotes/', data).then((r) => r.data),

  list: (params: { book_id?: string; user_id?: string; page?: number }) =>
    client.get<Quote[]>('/api/quotes/', { params }).then((r) => r.data),

  delete: (quoteId: string) =>
    client.delete(`/api/quotes/${quoteId}`).then((r) => r.data),

  like: (quoteId: string) =>
    client.post(`/api/quotes/${quoteId}/like`).then((r) => r.data),

  unlike: (quoteId: string) =>
    client.delete(`/api/quotes/${quoteId}/like`).then((r) => r.data),
}
