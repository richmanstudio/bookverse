interface BadgeData {
  icon: string
  name: string
  description: string
  earned_at?: string
}

export function BadgeList({ badges }: { badges: BadgeData[] }) {
  if (!badges.length) {
    return <p className="text-gray-400 font-body text-sm">Пока нет бейджей. Читай больше!</p>
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {badges.map((badge) => (
        <div
          key={badge.name}
          className="border-3 border-black p-3 text-center bg-white"
          style={{ boxShadow: '3px 3px 0px #000' }}
          title={badge.description}
        >
          <div className="text-3xl mb-1">{badge.icon}</div>
          <div className="font-heading font-bold text-xs uppercase">{badge.name}</div>
          <div className="font-body text-xs text-gray-500 mt-1">{badge.description}</div>
        </div>
      ))}
    </div>
  )
}
