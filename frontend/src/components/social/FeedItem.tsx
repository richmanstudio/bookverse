import { Link } from 'react-router-dom'
import { Avatar } from '../common/Avatar'
import { BookRating } from '../books/BookRating'
import type { FeedEvent } from '../../types'

const EVENT_LABELS: Record<string, string> = {
  finished_book: 'прочитал',
  wrote_review: 'написал рецензию на',
  added_quote: 'добавил цитату из',
  created_list: 'создал список',
  earned_badge: 'заработал бейдж',
  started_reading: 'начал читать',
}

const EVENT_COLORS: Record<string, string> = {
  finished_book: '#34D399',
  wrote_review: '#A78BFA',
  added_quote: '#F472B6',
  created_list: '#FBBF24',
  earned_badge: '#FF6B6B',
  started_reading: '#60A5FA',
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} мин. назад`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} ч. назад`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} дн. назад`
  return d.toLocaleDateString('ru-RU')
}

export function FeedItem({ event }: { event: FeedEvent }) {
  const meta = event.metadata || {}
  const color = EVENT_COLORS[event.event_type] || '#FBBF24'

  return (
    <div
      className="bg-white border-3 border-black p-4 fade-in"
      style={{ boxShadow: '4px 4px 0px #000' }}
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <Link to={`/profile/${event.user_username}`} className="flex-shrink-0">
          <Avatar src={event.user_avatar_url} name={event.user_display_name} size="md" />
        </Link>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center flex-wrap gap-1 mb-2">
            <Link to={`/profile/${event.user_username}`} className="font-heading font-bold text-sm hover:underline">
              {event.user_display_name}
            </Link>
            <span
              className="text-xs font-bold px-2 py-0.5 border-2 border-black"
              style={{ backgroundColor: color }}
            >
              {EVENT_LABELS[event.event_type]}
            </span>
            {meta.book_title && (
              <Link to={`/book/${meta.book_id}`} className="font-heading font-bold text-sm hover:underline truncate">
                «{meta.book_title}»
              </Link>
            )}
            {event.event_type === 'created_list' && meta.list_title && (
              <span className="font-heading font-bold text-sm">«{meta.list_title}»</span>
            )}
            {event.event_type === 'earned_badge' && (
              <span className="text-xl">{meta.badge_icon}</span>
            )}
          </div>

          {/* Content */}
          <div className="flex gap-3">
            {meta.cover_url && (
              <Link to={`/book/${meta.book_id}`} className="flex-shrink-0">
                <img
                  src={meta.cover_url}
                  alt={meta.book_title}
                  className="w-10 h-14 object-cover border-2 border-black"
                />
              </Link>
            )}
            <div className="flex-1 min-w-0">
              {event.event_type === 'finished_book' && meta.rating && (
                <BookRating rating={meta.rating} readonly size={14} />
              )}
              {event.event_type === 'added_quote' && meta.quote_preview && (
                <blockquote className="border-l-4 border-black pl-3 font-body text-sm italic text-gray-700">
                  «{meta.quote_preview}»
                </blockquote>
              )}
              {event.event_type === 'earned_badge' && (
                <div className="font-body text-sm text-gray-700">
                  {meta.badge_icon} {meta.badge_name}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 text-xs text-gray-400 font-body">{formatDate(event.created_at)}</div>
        </div>
      </div>
    </div>
  )
}
