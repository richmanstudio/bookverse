import { useState } from 'react'
import { Heart, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../common/Avatar'
import { quotesApi } from '../../api/quotes'
import { useAuth } from '../../hooks/useAuth'
import { useUIStore } from '../../stores/uiStore'
import type { Quote } from '../../types'

export function QuoteCard({ quote, onDelete }: { quote: Quote; onDelete?: () => void }) {
  const { user } = useAuth()
  const { addToast } = useUIStore()
  const [liked, setLiked] = useState(quote.is_liked)
  const [likesCount, setLikesCount] = useState(quote.likes_count)

  async function toggleLike() {
    if (!user) return
    try {
      if (liked) {
        await quotesApi.unlike(quote.id)
        setLiked(false)
        setLikesCount((c) => c - 1)
      } else {
        await quotesApi.like(quote.id)
        setLiked(true)
        setLikesCount((c) => c + 1)
      }
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  async function handleDelete() {
    if (!confirm('Удалить цитату?')) return
    try {
      await quotesApi.delete(quote.id)
      addToast('Цитата удалена', 'info')
      onDelete?.()
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  return (
    <div
      className="border-3 border-black bg-white p-5"
      style={{ boxShadow: '4px 4px 0px #000', borderLeft: '8px solid #000' }}
    >
      <blockquote className="font-body text-base italic text-gray-800 mb-3 leading-relaxed">
        «{quote.content}»
      </blockquote>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to={`/profile/${quote.user_username}`}>
            <Avatar src={quote.user_avatar_url} name={quote.user_display_name} size="sm" />
          </Link>
          <div>
            <Link to={`/profile/${quote.user_username}`} className="font-heading font-bold text-xs hover:underline">
              {quote.user_display_name}
            </Link>
            {quote.page_number && (
              <div className="text-xs text-gray-400">стр. {quote.page_number}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-1 text-xs font-bold transition-colors ${liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
          >
            <Heart size={14} className={liked ? 'fill-red-500' : ''} />
            {likesCount}
          </button>
          {user?.id === quote.user_id && (
            <button onClick={handleDelete} className="p-1 hover:text-red-500 transition-colors">
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
