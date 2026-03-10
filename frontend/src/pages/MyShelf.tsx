import { useState, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import { booksApi } from '../api/books'
import { ShelfView } from '../components/books/ShelfView'
import { BookSearch } from '../components/books/BookSearch'
import { Skeleton } from '../components/common/Skeleton'
import type { UserBook } from '../types'

const SHELF_CONFIG = [
  { id: 'want', title: 'Хочу прочитать', color: '#A78BFA' },
  { id: 'reading', title: 'Читаю сейчас', color: '#34D399' },
  { id: 'finished', title: 'Прочитано', color: '#FBBF24' },
]

export function MyShelf() {
  const [userBooks, setUserBooks] = useState<UserBook[]>([])
  const [loading, setLoading] = useState(true)
  const [showSearch, setShowSearch] = useState(false)

  async function loadBooks() {
    setLoading(true)
    try {
      const data = await booksApi.getMyShelf()
      setUserBooks(data)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  const shelves = SHELF_CONFIG.map((shelf) => ({
    ...shelf,
    books: userBooks.filter((ub) => ub.shelf === shelf.id),
  }))

  const totalBooks = userBooks.filter((b) => b.shelf === 'finished').length

  return (
    <div className="px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-black text-4xl uppercase">МОИ ПОЛКИ</h1>
          <p className="font-body text-gray-500 mt-1">{totalBooks} книг прочитано</p>
        </div>
        <button
          onClick={() => setShowSearch(!showSearch)}
          className="flex items-center gap-2 bg-black text-white font-heading font-bold px-5 py-3 border-3 border-black hover:translate-x-1 hover:translate-y-1 transition-transform"
          style={{ boxShadow: showSearch ? 'none' : '4px 4px 0px #000' }}
        >
          {showSearch ? <X size={18} /> : <Plus size={18} />}
          {showSearch ? 'Закрыть' : 'Добавить книгу'}
        </button>
      </div>

      {showSearch && (
        <div className="mb-8 border-3 border-black p-4 bg-yellow" style={{ boxShadow: '4px 4px 0px #000' }}>
          <h2 className="font-heading font-bold text-lg uppercase mb-3">Найди книгу</h2>
          <BookSearch onAdded={() => { loadBooks(); setShowSearch(false) }} />
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1,2,3].map((i) => (
            <div key={i}>
              <Skeleton className="h-10 w-48 mb-4" />
              <div className="flex gap-4">
                {[1,2,3,4].map((j) => <Skeleton key={j} className="w-32 h-48" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <ShelfView shelves={shelves} onUpdate={loadBooks} />
      )}
    </div>
  )
}
