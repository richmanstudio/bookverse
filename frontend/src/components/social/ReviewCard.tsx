import { useState } from 'react'
import { Heart, MessageCircle, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../common/Avatar'
import { BookRating } from '../books/BookRating'
import { reviewsApi } from '../../api/reviews'
import { useAuth } from '../../hooks/useAuth'
import { useUIStore } from '../../stores/uiStore'
import type { Review } from '../../types'

export function ReviewCard({ review, onDelete }: { review: Review; onDelete?: () => void }) {
  const { user } = useAuth()
  const { addToast } = useUIStore()
  const [liked, setLiked] = useState(review.is_liked)
  const [likesCount, setLikesCount] = useState(review.likes_count)
  const [showComments, setShowComments] = useState(false)

  async function toggleLike() {
    if (!user) return
    try {
      if (liked) {
        await reviewsApi.unlike(review.id)
        setLiked(false)
        setLikesCount((c) => c - 1)
      } else {
        await reviewsApi.like(review.id)
        setLiked(true)
        setLikesCount((c) => c + 1)
      }
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  async function handleDelete() {
    if (!confirm('Удалить рецензию?')) return
    try {
      await reviewsApi.delete(review.id)
      addToast('Рецензия удалена', 'info')
      onDelete?.()
    } catch {
      addToast('Ошибка удаления', 'error')
    }
  }

  return (
    <div className="border-3 border-black bg-white p-4" style={{ boxShadow: '4px 4px 0px #000' }}>
      <div className="flex gap-3 mb-3">
        <Link to={`/profile/${review.user_username}`}>
          <Avatar src={review.user_avatar_url} name={review.user_display_name} size="sm" />
        </Link>
        <div className="flex-1">
          <Link to={`/profile/${review.user_username}`} className="font-heading font-bold text-sm hover:underline">
            {review.user_display_name}
          </Link>
          <div className="flex items-center gap-2">
            <BookRating rating={review.rating} readonly size={14} />
            <span className="text-xs text-gray-400">
              {new Date(review.created_at).toLocaleDateString('ru-RU')}
            </span>
          </div>
        </div>
        {user?.id === review.user_id && (
          <button onClick={handleDelete} className="p-1 hover:text-red-500 transition-colors">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <p className="font-body text-sm text-gray-800 leading-relaxed mb-3">{review.content}</p>

      <div className="flex gap-4 pt-2 border-t-2 border-gray-100">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1 text-xs font-bold transition-colors ${liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
        >
          <Heart size={14} className={liked ? 'fill-red-500' : ''} />
          {likesCount}
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-black transition-colors"
        >
          <MessageCircle size={14} />
          Комментарии
        </button>
      </div>
    </div>
  )
}
