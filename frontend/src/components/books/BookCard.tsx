import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { Book } from '../../types'

interface BookCardProps {
  book: Book
  action?: React.ReactNode
  compact?: boolean
}

export function BookCard({ book, action, compact = false }: BookCardProps) {
  return (
    <div
      className="border-3 border-black bg-white flex flex-col transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
      style={{ boxShadow: '6px 6px 0px #000' }}
    >
      <Link to={`/book/${book.id}`} className="block">
        <div className="relative overflow-hidden border-b-3 border-black" style={{ paddingTop: compact ? '50%' : '140%' }}>
          {book.cover_url ? (
            <img
              src={book.cover_url}
              alt={book.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div
              className="absolute inset-0 flex items-end justify-center pb-3"
              style={{ backgroundColor: '#A78BFA' }}
            >
              <span className="font-heading font-black text-xs text-center text-white px-2">
                {book.title.slice(0, 20)}
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3 flex flex-col flex-1 gap-1">
        <Link to={`/book/${book.id}`}>
          <h3 className="font-heading font-bold text-sm leading-tight line-clamp-2 hover:underline">
            {book.title}
          </h3>
        </Link>
        <p className="font-body text-xs text-gray-600 truncate">{book.author}</p>
        {book.avg_rating > 0 && (
          <div className="flex items-center gap-1">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="font-body text-xs font-medium">{book.avg_rating.toFixed(1)}</span>
          </div>
        )}
        {action && <div className="mt-auto pt-2">{action}</div>}
      </div>
    </div>
  )
}
