import { Search, BookOpen, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const STEPS = [
  { num: '01', icon: Search, title: 'Найди книгу', desc: 'Ищи по названию или автору. Миллионы книг из Google Books.' },
  { num: '02', icon: BookOpen, title: 'Добавь на полку', desc: 'Хочу прочитать → Читаю → Прочитано. Ставь оценки.' },
  { num: '03', icon: Share2, title: 'Делись с миром', desc: 'Твои подписчики видят всё что ты читаешь. Пиши рецензии.' },
]

export function HowItWorks() {
  return (
    <section className="py-24 bg-violet-500" style={{ backgroundColor: '#A78BFA' }}>
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="font-heading font-black text-5xl md:text-6xl uppercase text-center mb-16 text-black">
          КАК ЭТО РАБОТАЕТ
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map(({ num, icon: Icon, title, desc }) => (
            <div key={num} className="text-center">
              <div
                className="inline-flex w-20 h-20 items-center justify-center border-3 border-black bg-white font-heading font-black text-3xl mb-4"
                style={{ boxShadow: '6px 6px 0px #000' }}
              >
                {num}
              </div>
              <div className="mb-3 flex justify-center">
                <div
                  className="w-12 h-12 border-3 border-black bg-yellow flex items-center justify-center"
                  style={{ boxShadow: '3px 3px 0px #000' }}
                >
                  <Icon size={20} />
                </div>
              </div>
              <h3 className="font-heading font-bold text-2xl mb-2 uppercase">{title}</h3>
              <p className="font-body text-base text-black">{desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link to="/register" className="btn-brutal text-lg px-10 py-5">
            Попробовать бесплатно
          </Link>
        </div>
      </div>
    </section>
  )
}
