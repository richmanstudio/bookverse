import { useState } from 'react'
import { BookOpen, ChevronDown } from 'lucide-react'
import { booksApi } from '../../api/books'
import { useUIStore } from '../../stores/uiStore'
import type { Book } from '../../types'

interface AddToShelfButtonProps {
  book: Book
  onAdded?: () => void
}

const SHELF_OPTIONS = [
  { value: 'want', label: 'Хочу прочитать' },
  { value: 'reading', label: 'Читаю сейчас' },
  { value: 'finished', label: 'Прочитано' },
]

export function AddToShelfButton({ book, onAdded }: AddToShelfButtonProps) {
  const { addToast } = useUIStore()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function add(shelf: string) {
    setOpen(false)
    setLoading(true)
    try {
      await booksApi.addToShelf({
        google_book_id: book.google_book_id || book.id,
        shelf,
        google_book_data: {
          google_book_id: book.google_book_id || book.id,
          title: book.title,
          author: book.author,
          cover_url: book.cover_url,
          isbn: book.isbn,
          year: book.year,
          pages: book.pages,
          genre: book.genre,
          description: book.description,
        },
      })
      addToast(`Добавлено на полку!`, 'success')
      onAdded?.()
    } catch {
      addToast('Ошибка', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="flex items-center gap-2 bg-black text-white font-heading font-bold px-4 py-2 border-3 border-black hover:translate-x-0.5 hover:translate-y-0.5 transition-transform disabled:opacity-50"
        style={{ boxShadow: loading ? 'none' : '3px 3px 0px #000' }}
      >
        <BookOpen size={16} />
        На полку
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 z-10 bg-white border-3 border-black" style={{ boxShadow: '4px 4px 0px #000', minWidth: '180px' }}>
          {SHELF_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => add(value)}
              className="w-full text-left px-4 py-2 font-body font-medium hover:bg-black hover:text-white transition-colors border-b-2 border-gray-100 last:border-b-0"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
