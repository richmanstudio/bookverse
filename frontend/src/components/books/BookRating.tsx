import { Star } from 'lucide-react'

interface BookRatingProps {
  rating: number
  onRate?: (rating: number) => void
  size?: number
  readonly?: boolean
}

export function BookRating({ rating, onRate, size = 20, readonly = false }: BookRatingProps) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onRate?.(star)}
          disabled={readonly}
          className={`transition-transform ${!readonly ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`}
          type="button"
        >
          <Star
            size={size}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 fill-none'}
            strokeWidth={2}
          />
        </button>
      ))}
    </div>
  )
}
