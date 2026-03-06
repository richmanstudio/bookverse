import client from './client'
import type { Book, UserBook, GoogleBookResult } from '../types'

export const booksApi = {
  search: (q: string) =>
    client.get<GoogleBookResult[]>('/api/books/search', { params: { q } }).then((r) => r.data),

  addToShelf: (data: {
    google_book_id: string
    shelf: string
    google_book_data: GoogleBookResult
  }) => client.post<UserBook>('/api/books/shelf', data).then((r) => r.data),

  updateShelf: (userBookId: string, data: {
    shelf?: string
    rating?: number
    started_at?: string
    finished_at?: string
  }) => client.patch<UserBook>(`/api/books/shelf/${userBookId}`, data).then((r) => r.data),

  removeFromShelf: (userBookId: string) =>
    client.delete(`/api/books/shelf/${userBookId}`).then((r) => r.data),

  getMyShelf: (shelves?: string[]) =>
    client.get<UserBook[]>('/api/books/shelf', {
      params: shelves ? { shelf: shelves } : {},
      paramsSerializer: (params) => {
        const parts: string[] = []
        if (params.shelf) {
          params.shelf.forEach((s: string) => parts.push(`shelf=${s}`))
        }
        return parts.join('&')
      },
    }).then((r) => r.data),

  getUserShelf: (userId: string) =>
    client.get<UserBook[]>(`/api/books/user/${userId}/shelf`).then((r) => r.data),

  getBook: (bookId: string) =>
    client.get<Book>(`/api/books/${bookId}`).then((r) => r.data),

  getBookReviews: (bookId: string, page = 1) =>
    client.get(`/api/books/${bookId}/reviews`, { params: { page } }).then((r) => r.data),

  getBookQuotes: (bookId: string, page = 1) =>
    client.get(`/api/books/${bookId}/quotes`, { params: { page } }).then((r) => r.data),

  getBookReaders: (bookId: string) =>
    client.get(`/api/books/${bookId}/readers`).then((r) => r.data),
}
