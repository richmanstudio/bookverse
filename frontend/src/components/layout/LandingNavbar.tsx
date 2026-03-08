import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

export function LandingNavbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white border-b-3 border-black">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-heading font-black text-2xl tracking-tight">BOOKVERSE</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="font-heading font-bold px-4 py-2 border-3 border-black hover:bg-black hover:text-white transition-colors"
          >
            Войти
          </Link>
          <Link
            to="/register"
            className="btn-brutal"
          >
            Начать читать
          </Link>
        </div>
      </div>
    </nav>
  )
}
