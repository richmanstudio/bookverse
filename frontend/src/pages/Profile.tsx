import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { usersApi } from '../api/users'
import { reviewsApi } from '../api/reviews'
import { quotesApi } from '../api/quotes'
import { listsApi } from '../api/lists'
import { booksApi } from '../api/books'
import { statsApi } from '../api/stats'
import { feedApi } from '../api/feed'
import { ProfileHeader } from '../components/profile/ProfileHeader'
import { BadgeList } from '../components/profile/BadgeList'
import { ActivityGrid } from '../components/profile/ActivityGrid'
import { ReviewCard } from '../components/social/ReviewCard'
import { QuoteCard } from '../components/social/QuoteCard'
import { FeedItem } from '../components/social/FeedItem'
import { BookCard } from '../components/books/BookCard'
import { Skeleton } from '../components/common/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useUIStore } from '../stores/uiStore'
import type { UserPublic, Review, Quote, UserBook, BookList, FeedEvent } from '../types'

type TabId = 'activity' | 'shelves' | 'reviews' | 'quotes' | 'lists' | 'badges'

export function Profile() {
  const { username } = useParams<{ username: string }>()
  const { user } = useAuth()
  const { addToast } = useUIStore()
  const [profile, setProfile] = useState<UserPublic | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabId>('activity')
  const [reviews, setReviews] = useState<Review[]>([])
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [shelves, setShelves] = useState<UserBook[]>([])
  const [lists, setLists] = useState<BookList[]>([])
  const [activityFeed, setActivityFeed] = useState<FeedEvent[]>([])
  const [activityGrid, setActivityGrid] = useState<{ date: string; count: number }[]>([])

  useEffect(() => {
    if (!username) return
    setLoading(true)
    usersApi.getProfile(username)
      .then(async (p) => {
        setProfile(p)
        const [revs, quots, shelfData, userLists, feed, stats] = await Promise.allSettled([
          reviewsApi.list({ user_id: p.id }),
          quotesApi.list({ user_id: p.id }),
          booksApi.getUserShelf(p.id),
          listsApi.getUserLists(p.id),
          feedApi.getUserFeed(p.id),
          statsApi.getUserStats(username),
        ])
        if (revs.status === 'fulfilled') setReviews(revs.value)
        if (quots.status === 'fulfilled') setQuotes(quots.value)
        if (shelfData.status === 'fulfilled') setShelves(shelfData.value)
        if (userLists.status === 'fulfilled') setLists(userLists.value)
        if (feed.status === 'fulfilled') setActivityFeed(feed.value.items)
        if (stats.status === 'fulfilled') setActivityGrid(stats.value.activity_grid)
      })
      .catch(() => addToast('Ошибка загрузки профиля', 'error'))
      .finally(() => setLoading(false))
  }, [username])

  if (loading) return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <Skeleton className="h-40 w-full mb-6" />
      <div className="grid grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-32" />)}
      </div>
    </div>
  )

  if (!profile) return <div className="px-6 py-8 text-center font-heading font-bold text-2xl">Пользователь не найден</div>

  const TABS: { id: TabId; label: string }[] = [
    { id: 'activity', label: 'Активность' },
    { id: 'shelves', label: `Полки (${shelves.length})` },
    { id: 'reviews', label: `Рецензии (${reviews.length})` },
    { id: 'quotes', label: `Цитаты (${quotes.length})` },
    { id: 'lists', label: `Списки (${lists.length})` },
    { id: 'badges', label: 'Бейджи' },
  ]

  const mockBadges = []
  if (profile.books_finished >= 1) mockBadges.push({ icon: '📖', name: 'Первая книга', description: 'Прочитал первую книгу' })
  if (profile.books_finished >= 10) mockBadges.push({ icon: '📚', name: 'Книгоман', description: 'Прочитал 10 книг' })
  if (reviews.length >= 5) mockBadges.push({ icon: '✍️', name: 'Критик', description: 'Написал 5 рецензий' })
  if (quotes.length >= 10) mockBadges.push({ icon: '💬', name: 'Цитатник', description: 'Добавил 10 цитат' })
  if (lists.length >= 3) mockBadges.push({ icon: '📋', name: 'Коллекционер', description: 'Создал 3 списка' })

  const finishedBooks = shelves.filter((b) => b.shelf === 'finished')
  const readingBooks = shelves.filter((b) => b.shelf === 'reading')
  const wantBooks = shelves.filter((b) => b.shelf === 'want')

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <ProfileHeader
        profile={profile}
        onFollowToggle={(following) => setProfile((p) => p ? { ...p, is_following: following } : p)}
      />

      {activityGrid.length > 0 && (
        <div className="mt-6 border-3 border-black p-5 bg-white" style={{ boxShadow: '4px 4px 0px #000' }}>
          <h2 className="font-heading font-bold text-sm uppercase mb-3">Активность за год</h2>
          <ActivityGrid data={activityGrid} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap border-b-3 border-black">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 font-heading font-bold text-xs border-r-2 border-black last:border-r-0 transition-colors ${
              activeTab === id ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {activeTab === 'activity' && (
          <div className="flex flex-col gap-4">
            {activityFeed.length === 0 ? (
              <p className="text-gray-400 font-body text-center py-8">Нет активности</p>
            ) : (
              activityFeed.map((event) => <FeedItem key={event.id} event={event} />)
            )}
          </div>
        )}

        {activeTab === 'shelves' && (
          <div className="space-y-6">
            {[
              { label: 'Читает сейчас', books: readingBooks, color: '#34D399' },
              { label: 'Прочитано', books: finishedBooks, color: '#FBBF24' },
              { label: 'Хочет прочитать', books: wantBooks, color: '#A78BFA' },
            ].map(({ label, books, color }) => books.length > 0 && (
              <div key={label}>
                <div
                  className="inline-block px-3 py-1 font-heading font-black text-sm uppercase border-3 border-black mb-3"
                  style={{ backgroundColor: color, boxShadow: '2px 2px 0px #000' }}
                >
                  {label} ({books.length})
                </div>
                <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
                  {books.map((ub) => <BookCard key={ub.id} book={ub.book} />)}
                </div>
              </div>
            ))}
            {shelves.length === 0 && (
              <p className="text-gray-400 font-body text-center py-8">Нет книг на полках</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="flex flex-col gap-4">
            {reviews.length === 0 ? (
              <p className="text-gray-400 font-body text-center py-8">Нет рецензий</p>
            ) : (
              reviews.map((r) => <ReviewCard key={r.id} review={r} />)
            )}
          </div>
        )}

        {activeTab === 'quotes' && (
          <div className="flex flex-col gap-4">
            {quotes.length === 0 ? (
              <p className="text-gray-400 font-body text-center py-8">Нет цитат</p>
            ) : (
              quotes.map((q) => <QuoteCard key={q.id} quote={q} />)
            )}
          </div>
        )}

        {activeTab === 'lists' && (
          <div className="flex flex-col gap-4">
            {lists.length === 0 ? (
              <p className="text-gray-400 font-body text-center py-8">Нет списков</p>
            ) : (
              lists.map((list) => (
                <div key={list.id} className="border-3 border-black p-4 bg-white" style={{ boxShadow: '3px 3px 0px #000' }}>
                  <h3 className="font-heading font-bold text-lg">{list.title}</h3>
                  {list.description && <p className="font-body text-sm text-gray-600">{list.description}</p>}
                  <div className="text-xs text-gray-400 mt-1">{list.books_count} книг</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'badges' && <BadgeList badges={mockBadges} />}
      </div>
    </div>
  )
}
