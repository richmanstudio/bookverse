import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const BOOK_COVERS = [
  { color: '#FF6B6B', title: 'М&М' },
  { color: '#FBBF24', title: '1984' },
  { color: '#A78BFA', title: 'Дюна' },
  { color: '#34D399', title: 'Алхим' },
  { color: '#F472B6', title: 'Сапие' },
  { color: '#FF6B6B', title: 'Три Т' },
]

export function HeroSection() {
  return (
    <section className="min-h-screen pt-16 flex items-center" style={{ background: 'linear-gradient(135deg, #F472B6 0%, #FBBF24 100%)' }}>
      <div className="max-w-7xl mx-auto px-6 py-16 w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left */}
        <div>
          <div
            className="inline-block bg-black text-white px-4 py-2 font-heading font-bold text-sm uppercase mb-6"
            style={{ boxShadow: '4px 4px 0px #F472B6' }}
          >
            Бесплатно навсегда для первых 1000 читателей
          </div>

          <h1 className="font-heading font-black text-6xl md:text-7xl leading-none mb-6 text-black">
            ЧИТАЙ.<br />
            ДЕЛИСЬ.<br />
            ОТКРЫВАЙ.
          </h1>

          <p className="font-body text-xl text-black mb-8 max-w-md font-medium" style={{ lineHeight: 1.6 }}>
            Социальная сеть для тех, кто любит книги. Веди учёт, находи единомышленников, открывай новые миры.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="btn-brutal text-lg px-8 py-4">
              Начать бесплатно
              <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="btn-brutal-outline text-lg px-8 py-4">
              Войти
            </Link>
          </div>

          <div className="mt-10 flex gap-8">
            {[['1000+', 'читателей'], ['20K+', 'книг'], ['50K+', 'рецензий']].map(([num, label]) => (
              <div key={label}>
                <div className="font-heading font-black text-3xl">{num}</div>
                <div className="font-body text-sm font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — book covers collage */}
        <div className="relative flex flex-wrap gap-3 justify-center">
          {BOOK_COVERS.map((book, i) => (
            <div
              key={i}
              className="border-3 border-black flex items-end justify-center"
              style={{
                width: i % 2 === 0 ? 90 : 110,
                height: i % 2 === 0 ? 130 : 160,
                backgroundColor: book.color,
                boxShadow: '4px 4px 0px #000',
                transform: `rotate(${[-3, 2, -2, 3, -1, 2][i]}deg)`,
                transition: 'transform 0.2s',
              }}
            >
              <span className="font-heading font-black text-xs text-white p-2 text-center">{book.title}</span>
            </div>
          ))}

          {/* Decorative stickers */}
          <div className="absolute -top-4 -right-4 bg-yellow border-3 border-black px-3 py-2 font-heading font-black text-2xl" style={{ boxShadow: '4px 4px 0px #000', transform: 'rotate(5deg)' }}>
            ⭐
          </div>
          <div className="absolute bottom-0 -left-4 bg-coral border-3 border-black px-3 py-2 font-heading font-black text-sm" style={{ boxShadow: '4px 4px 0px #000', transform: 'rotate(-4deg)' }}>
            📚 5/10
          </div>
        </div>
      </div>
    </section>
  )
}
