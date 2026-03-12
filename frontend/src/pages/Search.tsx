import { useState, useEffect } from 'react'
import { Search as SearchIcon, Users, Book } from 'lucide-react'
import { useDebounce } from '../hooks/useDebounce'
import { booksApi } from '../api/books'
import { usersApi } from '../api/users'
import { BookCard } from '../components/books/BookCard'
import { AddToShelfButton } from '../components/books/AddToShelfButton'
import { Avatar } from '../components/common/Avatar'
import { FollowButton } from '../components/profile/FollowButton'
import { useUIStore } from '../stores/uiStore'
import { Link } from 'react-router-dom'
import type { GoogleBookResult, UserPublic } from '../types'

export function Search() {
  const { addToast } = useUIStore()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'books' | 'people'>('books')
  const [books, setBooks] = useState<GoogleBookResult[]>([])
  const [people, setPeople] = useState<UserPublic[]>([])
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 500)

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setBooks([])
      setPeople([])
      return
    }
    setLoading(true)
    if (tab === 'books') {
      booksApi.search(debouncedQuery)
        .then(setBooks)
        .catch(() => addToast('Ошибка поиска', 'error'))
        .finally(() => setLoading(false))
    } else {
      // For people, search by username
      usersApi.getProfile(debouncedQuery)
        .then((user) => setPeople([user]))
        .catch(() => setPeople([]))
        .finally(() => setLoading(false))
    }
  }, [debouncedQuery, tab])

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <h1 className="font-heading font-black text-4xl uppercase mb-6">ПОИСК</h1>

      <div className="relative mb-4">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={22} />
        <input
          className="input-brutal pl-12 text-lg"
          placeholder={tab === 'books' ? 'Поиск книг по названию или автору...' : 'Поиск людей по username...'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {/* Tabs */}
      <div className="flex mb-6 border-3 border-black" style={{ boxShadow: '3px 3px 0px #000' }}>
        <button
          onClick={() => setTab('books')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 font-heading font-bold text-sm transition-colors ${
            tab === 'books' ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'
          }`}
        >
          <Book size={16} /> Книги
        </button>
        <button
          onClick={() => setTab('people')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 font-heading font-bold text-sm border-l-3 border-black transition-colors ${
            tab === 'people' ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'
          }`}
        >
          <Users size={16} /> Люди
        </button>
      </div>

      {loading && (
        <div className="text-center py-12 font-heading font-bold text-gray-400">Поиск...</div>
      )}

      {!loading && tab === 'books' && (
        <div>
          {books.length === 0 && query && (
            <div className="text-center py-12 text-gray-400 font-body">Книги не найдены</div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {books.map((book) => {
              // Convert GoogleBookResult to Book-like for BookCard
              const bookLike = {
                id: book.google_book_id,
                google_book_id: book.google_book_id,
                title: book.title,
                author: book.author,
                cover_url: book.cover_url,
                isbn: book.isbn,
                year: book.year,
                pages: book.pages,
                genre: book.genre,
                description: book.description,
                avg_rating: 0,
                ratings_count: 0,
              }
              return (
                <div key={book.google_book_id}>
                  <div className="border-3 border-black bg-white transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5" style={{ boxShadow: '6px 6px 0px #000' }}>
                    <div className="relative" style={{ paddingTop: '140%' }}>
                      {book.cover_url ? (
                        <img src={book.cover_url} alt={book.title} className="absolute inset-0 w-full h-full object-cover border-b-3 border-black" />
                      ) : (
                        <div className="absolute inset-0 bg-violet flex items-center justify-center border-b-3 border-black" style={{ backgroundColor: '#A78BFA' }}>
                          <span className="text-3xl">📚</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-heading font-bold text-xs line-clamp-2 mb-1">{book.title}</h3>
                      <p className="font-body text-xs text-gray-500 mb-2">{book.author}</p>
                      <AddToShelfButton book={bookLike as any} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {!loading && tab === 'people' && (
        <div className="flex flex-col gap-3">
          {people.length === 0 && query && (
            <div className="text-center py-12 text-gray-400 font-body">Пользователи не найдены</div>
          )}
          {people.map((person) => (
            <div
              key={person.id}
              className="flex items-center gap-4 border-3 border-black p-4 bg-white"
              style={{ boxShadow: '4px 4px 0px #000' }}
            >
              <Link to={`/profile/${person.username}`}>
                <Avatar src={person.avatar_url} name={person.display_name} size="lg" />
              </Link>
              <div className="flex-1">
                <Link to={`/profile/${person.username}`} className="font-heading font-bold text-lg hover:underline">
                  {person.display_name}
                </Link>
                <p className="text-sm text-gray-500 font-body">@{person.username}</p>
                <p className="text-xs text-gray-400 font-body">{person.books_finished} книг • {person.followers_count} подписчиков</p>
              </div>
              <FollowButton userId={person.id} isFollowing={person.is_following} />
            </div>
          ))}
        </div>
      )}

      {!query && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <p className="font-heading font-bold text-xl text-gray-400">
            {tab === 'books' ? 'Начни вводить название книги' : 'Введи username для поиска'}
          </p>
        </div>
      )}
    </div>
  )
}
