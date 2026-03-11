import { useState, useEffect, useCallback } from 'react'
import { feedApi } from '../api/feed'
import { FeedItem } from '../components/social/FeedItem'
import { FeedItemSkeleton } from '../components/common/Skeleton'
import { Button } from '../components/common/Button'
import type { FeedEvent } from '../types'

export function Feed() {
  const [events, setEvents] = useState<FeedEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)

  const load = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true)
      setEvents([])
      setCursor(null)
      setHasMore(true)
    } else {
      setLoadingMore(true)
    }

    try {
      const data = await feedApi.getFeed(reset ? undefined : cursor || undefined)
      if (reset) {
        setEvents(data.items)
      } else {
        setEvents((prev) => [...prev, ...data.items])
      }
      setCursor(data.next_cursor)
      setHasMore(!!data.next_cursor)
    } catch {
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [cursor])

  useEffect(() => {
    load(true)
  }, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-heading font-black text-4xl uppercase mb-8">
        ЛЕНТА
      </h1>

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1,2,3,4,5].map((i) => <FeedItemSkeleton key={i} />)}
        </div>
      ) : events.length === 0 ? (
        <div className="border-3 border-black p-8 text-center" style={{ boxShadow: '4px 4px 0px #000' }}>
          <div className="text-5xl mb-4">📚</div>
          <h2 className="font-heading font-bold text-xl mb-2">Лента пуста</h2>
          <p className="font-body text-gray-600">
            Подпишись на других читателей, чтобы видеть их активность.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {events.map((event) => (
            <FeedItem key={event.id} event={event} />
          ))}
          {hasMore && (
            <Button
              onClick={() => load(false)}
              loading={loadingMore}
              variant="outline"
              className="w-full justify-center"
            >
              Загрузить ещё
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
