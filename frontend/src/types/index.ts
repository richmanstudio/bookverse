export interface User {
  id: string
  username: string
  email: string
  first_name: string
  last_name: string
  display_name: string
  bio: string | null
  avatar_url: string | null
  level: number
  created_at: string
}

export interface UserPublic {
  id: string
  username: string
  display_name: string
  bio: string | null
  avatar_url: string | null
  level: number
  created_at: string
  followers_count: number
  following_count: number
  books_finished: number
  is_following: boolean
}

export interface Book {
  id: string
  google_book_id: string | null
  title: string
  author: string
  cover_url: string | null
  isbn: string | null
  year: number | null
  pages: number | null
  genre: string | null
  description: string | null
  avg_rating: number
  ratings_count: number
}

export interface UserBook {
  id: string
  book: Book
  shelf: 'want' | 'reading' | 'finished'
  rating: number | null
  started_at: string | null
  finished_at: string | null
  created_at: string
}

export interface Review {
  id: string
  user_id: string
  book_id: string
  content: string
  rating: number
  likes_count: number
  created_at: string
  user_username: string
  user_display_name: string
  user_avatar_url: string | null
  book_title: string
  book_cover_url: string | null
  is_liked: boolean
}

export interface Quote {
  id: string
  user_id: string
  book_id: string
  content: string
  page_number: number | null
  likes_count: number
  created_at: string
  user_username: string
  user_display_name: string
  user_avatar_url: string | null
  book_title: string
  book_cover_url: string | null
  is_liked: boolean
}

export interface FeedEvent {
  id: string
  user_id: string
  event_type: 'finished_book' | 'wrote_review' | 'added_quote' | 'created_list' | 'earned_badge' | 'started_reading'
  target_type: string | null
  target_id: string | null
  metadata: Record<string, any> | null
  created_at: string
  user_username: string
  user_display_name: string
  user_avatar_url: string | null
}

export interface BookList {
  id: string
  user_id: string
  title: string
  description: string | null
  is_public: boolean
  followers_count: number
  books_count: number
  created_at: string
  user_username: string
}

export interface ListDetail extends BookList {
  books: Book[]
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  criteria_type: string
  criteria_value: number
}

export interface UserBadge {
  user_id: string
  badge_id: string
  earned_at: string
  badge?: Badge
}

export interface Notification {
  id: string
  type: string
  content: string
  is_read: boolean
  link: string | null
  created_at: string
}

export interface Stats {
  books_finished_this_year: number
  books_finished_this_month: number
  total_pages: number
  avg_rating: number
  reviews_count: number
  quotes_count: number
  top_genres: { genre: string; count: number }[]
  top_authors: { author: string; count: number }[]
  monthly_breakdown: { month: number; year: number; count: number }[]
  activity_grid: { date: string; count: number }[]
}

export interface Comment {
  id: string
  user_id: string
  target_type: string
  target_id: string
  content: string
  created_at: string
  user_username: string
  user_display_name: string
  user_avatar_url: string | null
}

export interface GoogleBookResult {
  google_book_id: string
  title: string
  author: string
  cover_url: string | null
  isbn: string | null
  year: number | null
  pages: number | null
  genre: string | null
  description: string | null
}
