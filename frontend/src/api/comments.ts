import client from './client'
import type { Comment } from '../types'

export const commentsApi = {
  create: (data: { target_type: string; target_id: string; content: string }) =>
    client.post<Comment>('/api/comments/', data).then((r) => r.data),

  list: (target_type: string, target_id: string, page = 1) =>
    client.get<Comment[]>('/api/comments/', { params: { target_type, target_id, page } }).then((r) => r.data),

  delete: (commentId: string) =>
    client.delete(`/api/comments/${commentId}`).then((r) => r.data),
}
