interface AvatarProps {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const COLORS = ['#FF6B6B', '#FBBF24', '#A78BFA', '#34D399', '#F472B6']

function getColor(name: string) {
  const idx = name.charCodeAt(0) % COLORS.length
  return COLORS[idx]
}

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  }

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} border-3 border-black object-cover rounded-none ${className}`}
        style={{ boxShadow: '2px 2px 0px #000' }}
      />
    )
  }

  return (
    <div
      className={`${sizes[size]} border-3 border-black flex items-center justify-center font-heading font-bold ${className}`}
      style={{ backgroundColor: getColor(name), boxShadow: '2px 2px 0px #000' }}
    >
      {initials}
    </div>
  )
}
