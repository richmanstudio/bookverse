import { Heart } from 'lucide-react'

interface LikeButtonProps {
  liked: boolean
  count: number
  onToggle: () => void
}

export function LikeButton({ liked, count, onToggle }: LikeButtonProps) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-1 text-xs font-bold px-2 py-1 border-2 transition-all ${
        liked
          ? 'bg-red-500 text-white border-red-600'
          : 'bg-white text-gray-600 border-gray-300 hover:border-black'
      }`}
    >
      <Heart size={13} className={liked ? 'fill-white' : ''} />
      {count}
    </button>
  )
}
