import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen, Rss, Search, List, BarChart2, User, Bell, LogOut
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { Avatar } from '../common/Avatar'
import { useState, useEffect } from 'react'
import { notificationsApi } from '../../api/notifications'

const NAV_ITEMS = [
  { path: '/feed', label: 'Лента', icon: Rss },
  { path: '/shelves', label: 'Мои полки', icon: BookOpen },
  { path: '/search', label: 'Поиск', icon: Search },
  { path: '/lists', label: 'Списки', icon: List },
  { path: '/stats', label: 'Статистика', icon: BarChart2 },
]

export function AppSidebar() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    notificationsApi.getUnreadCount().then((r) => setUnreadCount(r.count)).catch(() => {})
    const interval = setInterval(() => {
      notificationsApi.getUnreadCount().then((r) => setUnreadCount(r.count)).catch(() => {})
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r-3 border-black flex flex-col z-30">
      <div className="p-5 border-b-3 border-black">
        <Link to="/feed" className="font-heading font-black text-2xl tracking-tight">
          BOOKVERSE
        </Link>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path || location.pathname.startsWith(path + '/')
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 font-heading font-bold border-2 transition-all ${
                active
                  ? 'bg-black text-white border-black'
                  : 'border-transparent hover:border-black hover:bg-yellow-100'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}

        <Link
          to="/notifications"
          className={`flex items-center gap-3 px-4 py-3 font-heading font-bold border-2 transition-all ${
            location.pathname === '/notifications'
              ? 'bg-black text-white border-black'
              : 'border-transparent hover:border-black hover:bg-yellow-100'
          }`}
        >
          <Bell size={18} />
          Уведомления
          {unreadCount > 0 && (
            <span className="ml-auto bg-coral border-2 border-black text-white text-xs font-bold px-2 py-0.5 min-w-5 text-center">
              {unreadCount}
            </span>
          )}
        </Link>
      </nav>

      {user && (
        <div className="p-4 border-t-3 border-black">
          <Link
            to={`/profile/${user.username}`}
            className="flex items-center gap-3 mb-3 hover:opacity-80 transition-opacity"
          >
            <Avatar src={user.avatar_url} name={user.display_name} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="font-heading font-bold text-sm truncate">{user.display_name}</div>
              <div className="text-xs text-gray-500">@{user.username}</div>
            </div>
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 font-body text-sm font-medium border-2 border-black hover:bg-black hover:text-white transition-colors"
          >
            <LogOut size={14} />
            Выйти
          </button>
        </div>
      )}
    </aside>
  )
}
