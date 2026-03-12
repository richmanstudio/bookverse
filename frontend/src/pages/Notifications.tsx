import { useState, useEffect } from 'react'
import { notificationsApi } from '../api/notifications'
import { Button } from '../components/common/Button'
import { Skeleton } from '../components/common/Skeleton'
import { Bell, CheckCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Notification } from '../types'

const TYPE_ICONS: Record<string, string> = {
  new_follower: '👤',
  review_liked: '❤️',
  quote_liked: '❤️',
  comment_received: '💬',
  badge_earned: '🏅',
}

function formatDate(str: string) {
  const d = new Date(str)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} мин. назад`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} ч. назад`
  return d.toLocaleDateString('ru-RU')
}

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    notificationsApi.getNotifications()
      .then((data) => {
        setNotifications(data.items)
        setUnreadCount(data.unread_count)
      })
      .finally(() => setLoading(false))
  }, [])

  async function markAllRead() {
    await notificationsApi.markAllRead()
    setNotifications((ns) => ns.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
  }

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <h1 className="font-heading font-black text-4xl uppercase">УВЕДОМЛЕНИЯ</h1>
          {unreadCount > 0 && (
            <span
              className="bg-coral border-3 border-black text-white font-heading font-bold px-3 py-1"
              style={{ boxShadow: '2px 2px 0px #000' }}
            >
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllRead} variant="outline" size="sm">
            <CheckCheck size={14} />
            Прочитать все
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1,2,3,4].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="border-3 border-black p-10 text-center" style={{ boxShadow: '4px 4px 0px #000' }}>
          <Bell size={48} className="mx-auto mb-3 text-gray-300" />
          <h2 className="font-heading font-bold text-xl mb-1">Нет уведомлений</h2>
          <p className="font-body text-gray-500">Они появятся, когда кто-то взаимодействует с тобой</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-4 border-3 border-black ${
                !n.is_read ? 'bg-yellow' : 'bg-white'
              }`}
              style={{ boxShadow: !n.is_read ? '3px 3px 0px #000' : '2px 2px 0px #ccc' }}
            >
              <span className="text-2xl flex-shrink-0">{TYPE_ICONS[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                {n.link ? (
                  <Link to={n.link} className="font-body text-sm font-medium hover:underline block">
                    {n.content}
                  </Link>
                ) : (
                  <p className="font-body text-sm font-medium">{n.content}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">{formatDate(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <div className="w-2 h-2 bg-coral border border-black rounded-full flex-shrink-0 mt-1.5" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
