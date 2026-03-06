import client from './client'
import type { BookList, ListDetail } from '../types'

export const listsApi = {
  create: (data: { title: string; description?: string; is_public?: boolean }) =>
    client.post<BookList>('/api/lists/', data).then((r) => r.data),

  getMyLists: () =>
    client.get<BookList[]>('/api/lists/').then((r) => r.data),

  getUserLists: (userId: string) =>
    client.get<BookList[]>('/api/lists/', { params: { user_id: userId } }).then((r) => r.data),

  getList: (listId: string) =>
    client.get<ListDetail>(`/api/lists/${listId}`).then((r) => r.data),

  update: (listId: string, data: { title?: string; description?: string; is_public?: boolean }) =>
    client.patch<BookList>(`/api/lists/${listId}`, data).then((r) => r.data),

  delete: (listId: string) =>
    client.delete(`/api/lists/${listId}`).then((r) => r.data),

  addBook: (listId: string, bookId: string) =>
    client.post(`/api/lists/${listId}/books`, { book_id: bookId }).then((r) => r.data),

  removeBook: (listId: string, bookId: string) =>
    client.delete(`/api/lists/${listId}/books/${bookId}`).then((r) => r.data),

  reorder: (listId: string, bookIds: string[]) =>
    client.patch(`/api/lists/${listId}/books/reorder`, { book_ids: bookIds }).then((r) => r.data),
}
