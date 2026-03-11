import { Calendar, BookOpen } from 'lucide-react'
import { Avatar } from '../common/Avatar'
import { FollowButton } from './FollowButton'
import { useAuth } from '../../hooks/useAuth'
import type { UserPublic } from '../../types'

interface ProfileHeaderProps {
  profile: UserPublic
  onFollowToggle?: (following: boolean) => void
}

const LEVEL_LABELS: Record<number, string> = {
  1: '📖 Новичок',
  2: '📚 Читатель',
  3: '🏛️ Книгоман',
  4: '⭐ Библиофил',
  5: '🔮 Мастер слова',
}

export function ProfileHeader({ profile, onFollowToggle }: ProfileHeaderProps) {
  const { user } = useAuth()
  const isOwnProfile = user?.id === profile.id

  return (
    <div className="border-3 border-black p-6 bg-white" style={{ boxShadow: '6px 6px 0px #000' }}>
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
        <Avatar src={profile.avatar_url} name={profile.display_name} size="xl" />

        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading font-black text-3xl">{profile.display_name}</h1>
              <p className="text-gray-500 font-body">@{profile.username}</p>
              <div
                className="inline-block mt-1 px-2 py-0.5 border-2 border-black text-xs font-bold"
                style={{ backgroundColor: '#FBBF24' }}
              >
                {LEVEL_LABELS[profile.level] || LEVEL_LABELS[1]}
              </div>
            </div>

            {!isOwnProfile && (
              <FollowButton
                userId={profile.id}
                isFollowing={profile.is_following}
                onToggle={onFollowToggle}
              />
            )}
          </div>

          {profile.bio && (
            <p className="font-body text-sm text-gray-700 mt-3 max-w-lg">{profile.bio}</p>
          )}

          <div className="flex flex-wrap gap-6 mt-4">
            <div className="text-center">
              <div className="font-heading font-black text-2xl">{profile.books_finished}</div>
              <div className="text-xs text-gray-500 font-body">книг прочитано</div>
            </div>
            <div className="text-center">
              <div className="font-heading font-black text-2xl">{profile.followers_count}</div>
              <div className="text-xs text-gray-500 font-body">подписчиков</div>
            </div>
            <div className="text-center">
              <div className="font-heading font-black text-2xl">{profile.following_count}</div>
              <div className="text-xs text-gray-500 font-body">подписок</div>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400 font-body">
              <Calendar size={12} />
              С {new Date(profile.created_at).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
