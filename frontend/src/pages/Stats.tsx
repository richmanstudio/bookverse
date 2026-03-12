import { useState, useEffect } from 'react'
import { statsApi } from '../api/stats'
import { StatsGrid } from '../components/profile/StatsGrid'
import { ActivityGrid } from '../components/profile/ActivityGrid'
import { Skeleton } from '../components/common/Skeleton'
import { BookCard } from '../components/books/BookCard'
import { AddToShelfButton } from '../components/books/AddToShelfButton'
import type { Stats, Book } from '../types'

export function Stats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recs, setRecs] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([statsApi.getMyStats(), statsApi.getRecommendations()])
      .then(([s, r]) => {
        setStats(s)
        setRecs(r)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <Skeleton className="h-12 w-64 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[1,2,3,4].map((i) => <Skeleton key={i} className="h-24" />)}
      </div>
    </div>
  )

  if (!stats) return null

  const maxMonthCount = Math.max(...stats.monthly_breakdown.map((m) => m.count), 1)
  const MONTH_LABELS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <h1 className="font-heading font-black text-4xl uppercase mb-8">СТАТИСТИКА</h1>

      <StatsGrid stats={stats} />

      {/* Monthly Chart */}
      <div className="mt-8 border-3 border-black p-6 bg-white" style={{ boxShadow: '6px 6px 0px #000' }}>
        <h2 className="font-heading font-bold text-xl uppercase mb-4">Книги по месяцам</h2>
        <div className="flex items-end gap-2 h-32">
          {MONTH_LABELS.map((month, i) => {
            const monthData = stats.monthly_breakdown.find((m) => m.month === i + 1)
            const count = monthData?.count || 0
            const height = maxMonthCount > 0 ? Math.max((count / maxMonthCount) * 100, count > 0 ? 10 : 0) : 0
            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full relative">
                  <div
                    className="w-full border-2 border-black bg-violet transition-all"
                    style={{ height: `${height}px`, backgroundColor: count > 0 ? '#A78BFA' : '#e5e7eb', minHeight: count > 0 ? 4 : 0 }}
                    title={`${month}: ${count} книг`}
                  />
                </div>
                <span className="text-xs font-body text-gray-500">{month}</span>
                {count > 0 && <span className="text-xs font-bold">{count}</span>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Activity Grid */}
      <div className="mt-6 border-3 border-black p-6 bg-white" style={{ boxShadow: '6px 6px 0px #000' }}>
        <h2 className="font-heading font-bold text-xl uppercase mb-4">Активность за год</h2>
        <ActivityGrid data={stats.activity_grid} />
      </div>

      {/* Top Genres and Authors */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {stats.top_genres.length > 0 && (
          <div className="border-3 border-black p-5 bg-white" style={{ boxShadow: '4px 4px 0px #000' }}>
            <h2 className="font-heading font-bold text-lg uppercase mb-4">Топ жанров</h2>
            <div className="flex flex-col gap-2">
              {stats.top_genres.map(({ genre, count }) => (
                <div key={genre} className="flex items-center gap-2">
                  <span className="font-body text-sm w-28 truncate">{genre}</span>
                  <div className="flex-1 bg-gray-100 border-2 border-gray-300 h-5 relative">
                    <div
                      className="h-full border-r-2 border-black"
                      style={{
                        width: `${(count / stats.top_genres[0].count) * 100}%`,
                        backgroundColor: '#F472B6',
                      }}
                    />
                  </div>
                  <span className="font-heading font-bold text-sm w-6 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.top_authors.length > 0 && (
          <div className="border-3 border-black p-5 bg-white" style={{ boxShadow: '4px 4px 0px #000' }}>
            <h2 className="font-heading font-bold text-lg uppercase mb-4">Топ авторов</h2>
            <div className="flex flex-col gap-2">
              {stats.top_authors.map(({ author, count }) => (
                <div key={author} className="flex items-center gap-2">
                  <span className="font-body text-sm w-28 truncate">{author}</span>
                  <div className="flex-1 bg-gray-100 border-2 border-gray-300 h-5 relative">
                    <div
                      className="h-full border-r-2 border-black"
                      style={{
                        width: `${(count / stats.top_authors[0].count) * 100}%`,
                        backgroundColor: '#34D399',
                      }}
                    />
                  </div>
                  <span className="font-heading font-bold text-sm w-6 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {recs.length > 0 && (
        <div className="mt-8">
          <div
            className="border-3 border-black px-4 py-2 font-heading font-black text-lg uppercase mb-4 inline-block"
            style={{ backgroundColor: '#FBBF24', boxShadow: '3px 3px 0px #000' }}
          >
            Рекомендации для тебя
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recs.slice(0, 8).map((book) => (
              <BookCard
                key={book.id}
                book={book}
                action={<AddToShelfButton book={book} />}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
