import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function CTASection() {
  return (
    <section className="py-28 bg-coral" style={{ backgroundColor: '#FF6B6B' }}>
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="font-heading font-black text-7xl md:text-9xl leading-none uppercase text-black mb-8">
          НАЧНИ<br />ЧИТАТЬ<br />СЕГОДНЯ
        </div>
        <p className="font-body text-xl font-medium mb-10 text-black">
          Присоединяйся к тысячам читателей. Бесплатно, без рекламы, без алгоритмов.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center gap-3 bg-black text-white font-heading font-black text-xl px-10 py-5 border-3 border-black"
          style={{ boxShadow: '6px 6px 0px #000000' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translate(6px, 6px)'
            e.currentTarget.style.boxShadow = 'none'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = ''
            e.currentTarget.style.boxShadow = '6px 6px 0px #000000'
          }}
        >
          Создать аккаунт
          <ArrowRight size={24} />
        </Link>
      </div>
    </section>
  )
}
