import { useState } from 'react'
import { Search, Plus, Loader } from 'lucide-react'
import { useDebounce } from '../../hooks/useDebounce'
import { booksApi } from '../../api/books'
import { useUIStore } from '../../stores/uiStore'
import type { GoogleBookResult } from '../../types'
import { useEffect } from 'react'

interface BookSearchProps {
  onAdded?: () => void
  placeholder?: string
}

const SHELF_LABELS: Record<string, string> = {
  want: 'Хочу прочитать',
  reading: 'Читаю',
  finished: 'Прочитано',
}

export function BookSearch({ onAdded }: BookSearchProps) {
  const { addToast } = useUIStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GoogleBookResult[]>([])
  const [loading, setLoading] = useState(false)
  const [addingId, setAddingId] = useState<string | null>(null)
  const debouncedQuery = useDebounce(query, 500)

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    booksApi.search(debouncedQuery)
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => setLoading(false))
  }, [debouncedQuery])

  async function addToShelf(book: GoogleBookResult, shelf: string) {
    setAddingId(book.google_book_id)
    try {
      await booksApi.addToShelf({
        google_book_id: book.google_book_id,
        shelf,
        google_book_data: book,
      })
      addToast(`"${book.title}" добавлено на полку "${SHELF_LABELS[shelf]}"`, 'success')
      onAdded?.()
    } catch {
      addToast('Ошибка при добавлении', 'error')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="w-full">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          className="input-brutal pl-12"
          placeholder="Найти книгу по названию или автору..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading && (
          <Loader className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-gray-400" size={18} />
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-2 border-3 border-black bg-white" style={{ boxShadow: '4px 4px 0px #000' }}>
          {results.map((book) => (
            <div key={book.google_book_id} className="flex items-center gap-3 p-3 border-b-2 border-gray-200 last:border-b-0">
              {book.cover_url ? (
                <img src={book.cover_url} alt={book.title} className="w-10 h-14 object-cover border-2 border-black flex-shrink-0" />
              ) : (
                <div className="w-10 h-14 bg-violet-300 border-2 border-black flex-shrink-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-center">📚</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-heading font-bold text-sm truncate">{book.title}</div>
                <div className="font-body text-xs text-gray-600 truncate">{book.author}</div>
                {book.year && <div className="font-body text-xs text-gray-400">{book.year}</div>}
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                {['want', 'reading', 'finished'].map((shelf) => (
                  <button
                    key={shelf}
                    onClick={() => addToShelf(book, shelf)}
                    disabled={addingId === book.google_book_id}
                    className="text-xs font-bold border-2 border-black px-2 py-1 hover:bg-black hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {addingId === book.google_book_id ? '...' : SHELF_LABELS[shelf]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
