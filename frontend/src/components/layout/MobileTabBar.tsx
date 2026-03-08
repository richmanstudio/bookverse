import { Link, useLocation } from 'react-router-dom'
import { Rss, BookOpen, Search, BarChart2, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const TAB_ITEMS = [
  { path: '/feed', icon: Rss, label: 'Лента' },
  { path: '/shelves', icon: BookOpen, label: 'Полки' },
  { path: '/search', icon: Search, label: 'Поиск' },
  { path: '/stats', icon: BarChart2, label: 'Стат.' },
]

export function MobileTabBar() {
  const location = useLocation()
  const { user } = useAuth()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-3 border-black flex z-30 md:hidden">
      {TAB_ITEMS.map(({ path, icon: Icon, label }) => {
        const active = location.pathname === path
        return (
          <Link
            key={path}
            to={path}
            className={`flex-1 flex flex-col items-center py-3 gap-1 font-heading font-bold text-xs ${
              active ? 'bg-black text-white' : 'text-black'
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        )
      })}
      {user && (
        <Link
          to={`/profile/${user.username}`}
          className={`flex-1 flex flex-col items-center py-3 gap-1 font-heading font-bold text-xs ${
            location.pathname.includes('/profile') ? 'bg-black text-white' : 'text-black'
          }`}
        >
          <User size={20} />
          Профиль
        </Link>
      )}
    </nav>
  )
}
