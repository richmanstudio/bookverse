import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { listsApi } from '../api/lists'
import { BookSearch } from '../components/books/BookSearch'
import { Button } from '../components/common/Button'
import { useAuth } from '../hooks/useAuth'
import { useUIStore } from '../stores/uiStore'
import { Skeleton } from '../components/common/Skeleton'
import type { ListDetail as ListDetailType } from '../types'

export function ListDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { addToast } = useUIStore()
  const [list, setList] = useState<ListDetailType | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddBook, setShowAddBook] = useState(false)

  async function loadList() {
    if (!id) return
    try {
      const data = await listsApi.getList(id)
      setList(data)
    } catch {
      addToast('Ошибка загрузки', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadList()
  }, [id])

  async function removeBook(bookId: string) {
    if (!id) return
    try {
      await listsApi.removeBook(id, bookId)
      setList((l) => l ? { ...l, books: l.books.filter((b) => b.id !== bookId) } : null)
      addToast('Книга удалена из списка', 'info')
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  if (loading) return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <Skeleton className="h-10 w-2/3 mb-6" />
      <div className="grid grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-48" />)}
      </div>
    </div>
  )

  if (!list) return <div className="px-6 py-8 text-center font-heading font-bold text-2xl">Список не найден</div>

  const isOwner = user?.id === list.user_id

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <Link to="/lists" className="flex items-center gap-1 font-body text-sm text-gray-500 hover:text-black mb-6 transition-colors">
        <ArrowLeft size={14} /> Все списки
      </Link>

      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-heading font-black text-4xl">{list.title}</h1>
            {list.description && (
              <p className="font-body text-gray-600 mt-2">{list.description}</p>
            )}
            <div className="flex gap-3 mt-2 text-sm text-gray-500 font-body">
              <span>@{list.user_username}</span>
              <span>{list.books.length} книг</span>
              <span>{list.followers_count} подписчиков</span>
            </div>
          </div>
          {isOwner && (
            <Button onClick={() => setShowAddBook(!showAddBook)} variant="outline" size="sm">
              <Plus size={14} />
              Добавить
            </Button>
          )}
        </div>

        {isOwner && showAddBook && (
          <div className="mt-4 p-4 border-3 border-black bg-yellow" style={{ boxShadow: '4px 4px 0px #000' }}>
            <p className="font-heading font-bold text-sm uppercase mb-2">Найди и добавь книгу на полку — она появится здесь</p>
            <BookSearch onAdded={loadList} />
          </div>
        )}
      </div>

      {list.books.length === 0 ? (
        <div className="text-center py-12 border-3 border-black" style={{ boxShadow: '4px 4px 0px #000' }}>
          <div className="text-5xl mb-3">📚</div>
          <p className="font-body text-gray-600">Список пуст. Добавь книги!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {list.books.map((book) => (
            <div key={book.id} className="relative group">
              <div
                className="border-3 border-black bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform"
                style={{ boxShadow: '4px 4px 0px #000' }}
              >
                <Link to={`/book/${book.id}`}>
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="w-full border-b-3 border-black"
                      style={{ height: 160, objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="w-full flex items-center justify-center border-b-3 border-black" style={{ height: 160, backgroundColor: '#A78BFA' }}>
                      <span className="text-3xl">📚</span>
                    </div>
                  )}
                </Link>
                <div className="p-3">
                  <Link to={`/book/${book.id}`} className="font-heading font-bold text-xs line-clamp-2 hover:underline block">
                    {book.title}
                  </Link>
                  <p className="font-body text-xs text-gray-500">{book.author}</p>
                </div>
              </div>
              {isOwner && (
                <button
                  onClick={() => removeBook(book.id)}
                  className="absolute top-2 right-2 w-6 h-6 bg-white border-2 border-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                >
                  <Trash2 size={10} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
