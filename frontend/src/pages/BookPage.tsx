import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Star, BookOpen, FileText, Quote } from 'lucide-react'
import { booksApi } from '../api/books'
import { reviewsApi } from '../api/reviews'
import { quotesApi } from '../api/quotes'
import { ReviewCard } from '../components/social/ReviewCard'
import { QuoteCard } from '../components/social/QuoteCard'
import { AddToShelfButton } from '../components/books/AddToShelfButton'
import { Button } from '../components/common/Button'
import { Textarea } from '../components/common/Input'
import { BookRating } from '../components/books/BookRating'
import { Modal } from '../components/common/Modal'
import { Skeleton } from '../components/common/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useUIStore } from '../stores/uiStore'
import type { Book, Review, Quote as QuoteType } from '../types'

export function BookPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { addToast } = useUIStore()
  const [book, setBook] = useState<Book | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [quotes, setQuotes] = useState<QuoteType[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'reviews' | 'quotes' | 'readers'>('reviews')
  const [readers, setReaders] = useState<any[]>([])

  // Review modal
  const [reviewModal, setReviewModal] = useState(false)
  const [reviewContent, setReviewContent] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [submittingReview, setSubmittingReview] = useState(false)

  // Quote modal
  const [quoteModal, setQuoteModal] = useState(false)
  const [quoteContent, setQuoteContent] = useState('')
  const [quotePage, setQuotePage] = useState('')
  const [submittingQuote, setSubmittingQuote] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([
      booksApi.getBook(id),
      booksApi.getBookReviews(id),
      booksApi.getBookQuotes(id),
      booksApi.getBookReaders(id),
    ]).then(([b, r, q, rd]) => {
      setBook(b)
      setReviews(r)
      setQuotes(q)
      setReaders(rd)
    }).catch(() => addToast('Ошибка загрузки книги', 'error'))
      .finally(() => setLoading(false))
  }, [id])

  async function submitReview() {
    if (!book || !reviewContent.trim()) return
    setSubmittingReview(true)
    try {
      const review = await reviewsApi.create({ book_id: book.id, content: reviewContent, rating: reviewRating })
      setReviews((r) => [review, ...r])
      setReviewModal(false)
      setReviewContent('')
      setReviewRating(5)
      addToast('Рецензия опубликована!', 'success')
    } catch (err: any) {
      addToast(err.response?.data?.detail || 'Ошибка', 'error')
    } finally {
      setSubmittingReview(false)
    }
  }

  async function submitQuote() {
    if (!book || !quoteContent.trim()) return
    setSubmittingQuote(true)
    try {
      const quote = await quotesApi.create({
        book_id: book.id,
        content: quoteContent,
        page_number: quotePage ? parseInt(quotePage) : undefined,
      })
      setQuotes((q) => [quote, ...q])
      setQuoteModal(false)
      setQuoteContent('')
      setQuotePage('')
      addToast('Цитата добавлена!', 'success')
    } catch (err: any) {
      addToast(err.response?.data?.detail || 'Ошибка', 'error')
    } finally {
      setSubmittingQuote(false)
    }
  }

  if (loading) return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <div className="flex gap-8">
        <Skeleton className="w-48 h-72" />
        <div className="flex-1">
          <Skeleton className="h-10 w-2/3 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  )

  if (!book) return <div className="px-6 py-8 text-center font-heading font-bold text-2xl">Книга не найдена</div>

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      {/* Book header */}
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        <div className="flex-shrink-0">
          {book.cover_url ? (
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-48 border-3 border-black"
              style={{ boxShadow: '6px 6px 0px #000' }}
            />
          ) : (
            <div
              className="w-48 h-72 border-3 border-black flex items-center justify-center"
              style={{ backgroundColor: '#A78BFA', boxShadow: '6px 6px 0px #000' }}
            >
              <BookOpen size={48} className="text-white" />
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="font-heading font-black text-4xl mb-2">{book.title}</h1>
          <p className="font-body text-xl text-gray-600 mb-3">{book.author}</p>

          <div className="flex flex-wrap gap-3 mb-4">
            {book.year && (
              <span className="tag-brutal">{book.year}</span>
            )}
            {book.genre && (
              <span className="tag-brutal">{book.genre}</span>
            )}
            {book.pages && (
              <span className="tag-brutal">{book.pages} стр.</span>
            )}
          </div>

          {book.avg_rating > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <BookRating rating={Math.round(book.avg_rating)} readonly size={22} />
              <span className="font-heading font-black text-xl">{book.avg_rating.toFixed(1)}</span>
              <span className="font-body text-sm text-gray-500">({book.ratings_count} оценок)</span>
            </div>
          )}

          {book.description && (
            <p className="font-body text-sm text-gray-700 leading-relaxed mb-4 max-w-lg">
              {book.description}
            </p>
          )}

          {user && (
            <div className="flex flex-wrap gap-3">
              <AddToShelfButton book={book} />
              <button
                onClick={() => setReviewModal(true)}
                className="flex items-center gap-2 px-4 py-2 border-3 border-black font-heading font-bold text-sm bg-violet hover:bg-black hover:text-white transition-colors"
                style={{ backgroundColor: '#A78BFA', boxShadow: '3px 3px 0px #000' }}
              >
                <FileText size={16} />
                Рецензия
              </button>
              <button
                onClick={() => setQuoteModal(true)}
                className="flex items-center gap-2 px-4 py-2 border-3 border-black font-heading font-bold text-sm"
                style={{ backgroundColor: '#F472B6', boxShadow: '3px 3px 0px #000' }}
              >
                <Quote size={16} />
                Цитата
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b-3 border-black mb-6">
        {[
          { id: 'reviews', label: `Рецензии (${reviews.length})` },
          { id: 'quotes', label: `Цитаты (${quotes.length})` },
          { id: 'readers', label: `Читают (${readers.length})` },
        ].map(({ id: tabId, label }) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId as any)}
            className={`px-6 py-3 font-heading font-bold text-sm border-r-2 border-black last:border-r-0 transition-colors ${
              activeTab === tabId ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'reviews' && (
        <div className="flex flex-col gap-4">
          {reviews.length === 0 ? (
            <p className="text-gray-400 font-body text-center py-8">Пока нет рецензий. Будь первым!</p>
          ) : (
            reviews.map((r) => (
              <ReviewCard key={r.id} review={r} onDelete={() => setReviews((rs) => rs.filter((x) => x.id !== r.id))} />
            ))
          )}
        </div>
      )}

      {activeTab === 'quotes' && (
        <div className="flex flex-col gap-4">
          {quotes.length === 0 ? (
            <p className="text-gray-400 font-body text-center py-8">Пока нет цитат.</p>
          ) : (
            quotes.map((q) => (
              <QuoteCard key={q.id} quote={q} onDelete={() => setQuotes((qs) => qs.filter((x) => x.id !== q.id))} />
            ))
          )}
        </div>
      )}

      {activeTab === 'readers' && (
        <div className="flex flex-wrap gap-3">
          {readers.map((r: any) => (
            <div key={r.user_id} className="flex items-center gap-2 border-2 border-black px-3 py-2 text-sm font-body">
              <span className="font-bold">{r.display_name}</span>
              <span className={`text-xs px-1 border border-black ${
                r.shelf === 'finished' ? 'bg-mint' : r.shelf === 'reading' ? 'bg-yellow' : 'bg-violet'
              }`}>
                {r.shelf === 'finished' ? 'Прочитал' : r.shelf === 'reading' ? 'Читает' : 'Хочет'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Написать рецензию">
        <div className="flex flex-col gap-4">
          <div>
            <label className="font-heading font-bold text-sm uppercase mb-2 block">Оценка</label>
            <BookRating rating={reviewRating} onRate={setReviewRating} size={28} />
          </div>
          <Textarea
            label="Рецензия"
            placeholder="Расскажи о книге..."
            rows={5}
            value={reviewContent}
            onChange={(e) => setReviewContent(e.target.value)}
          />
          <Button onClick={submitReview} loading={submittingReview} className="w-full justify-center">
            Опубликовать
          </Button>
        </div>
      </Modal>

      {/* Quote Modal */}
      <Modal open={quoteModal} onClose={() => setQuoteModal(false)} title="Добавить цитату">
        <div className="flex flex-col gap-4">
          <Textarea
            label="Цитата"
            placeholder="Введи любимую цитату..."
            rows={4}
            value={quoteContent}
            onChange={(e) => setQuoteContent(e.target.value)}
          />
          <div>
            <label className="font-heading font-bold text-sm uppercase mb-1 block">Страница (необязательно)</label>
            <input
              type="number"
              className="input-brutal"
              placeholder="123"
              value={quotePage}
              onChange={(e) => setQuotePage(e.target.value)}
            />
          </div>
          <Button onClick={submitQuote} loading={submittingQuote} className="w-full justify-center">
            Добавить
          </Button>
        </div>
      </Modal>
    </div>
  )
}
