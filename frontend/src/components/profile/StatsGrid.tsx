interface StatCardProps {
  value: string | number
  label: string
  color?: string
}

function StatCard({ value, label, color = '#FBBF24' }: StatCardProps) {
  return (
    <div
      className="border-3 border-black p-5 text-center"
      style={{ backgroundColor: color, boxShadow: '4px 4px 0px #000' }}
    >
      <div className="font-heading font-black text-4xl">{value}</div>
      <div className="font-body text-sm font-medium mt-1">{label}</div>
    </div>
  )
}

interface StatsGridProps {
  stats: {
    books_finished_this_year: number
    total_pages: number
    avg_rating: number
    reviews_count: number
  }
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard value={stats.books_finished_this_year} label="книг в этом году" color="#34D399" />
      <StatCard value={stats.total_pages.toLocaleString()} label="страниц прочитано" color="#A78BFA" />
      <StatCard value={stats.avg_rating > 0 ? stats.avg_rating.toFixed(1) : '—'} label="средний рейтинг" color="#FBBF24" />
      <StatCard value={stats.reviews_count} label="рецензий написано" color="#F472B6" />
    </div>
  )
}
