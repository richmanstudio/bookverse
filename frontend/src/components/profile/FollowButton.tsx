import { useState } from 'react'
import { UserPlus, UserMinus } from 'lucide-react'
import { usersApi } from '../../api/users'
import { useUIStore } from '../../stores/uiStore'

interface FollowButtonProps {
  userId: string
  isFollowing: boolean
  onToggle?: (following: boolean) => void
}

export function FollowButton({ userId, isFollowing, onToggle }: FollowButtonProps) {
  const { addToast } = useUIStore()
  const [following, setFollowing] = useState(isFollowing)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    try {
      if (following) {
        await usersApi.unfollow(userId)
        setFollowing(false)
        onToggle?.(false)
        addToast('Вы отписались', 'info')
      } else {
        await usersApi.follow(userId)
        setFollowing(true)
        onToggle?.(true)
        addToast('Вы подписались!', 'success')
      }
    } catch {
      addToast('Ошибка', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 border-3 border-black font-heading font-bold text-sm transition-all disabled:opacity-50 ${
        following
          ? 'bg-white text-black hover:bg-black hover:text-white'
          : 'bg-black text-white'
      }`}
      style={{ boxShadow: '3px 3px 0px #000' }}
    >
      {following ? <UserMinus size={16} /> : <UserPlus size={16} />}
      {following ? 'Отписаться' : 'Подписаться'}
    </button>
  )
}
