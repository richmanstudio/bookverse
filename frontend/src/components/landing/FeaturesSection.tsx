import { BookOpen, Star, Users, BarChart2 } from 'lucide-react'

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Три полки',
    desc: 'Хочу прочитать, Читаю, Прочитано. Drag & drop между полками. Добавляй книги через поиск.',
    color: '#F472B6',
  },
  {
    icon: Star,
    title: 'Рецензии и цитаты',
    desc: 'Пиши развёрнутые рецензии, сохраняй любимые цитаты с номером страницы. Лайки и комментарии.',
    color: '#FBBF24',
  },
  {
    icon: Users,
    title: 'Живая лента',
    desc: 'Смотри что читают твои подписчики. Никаких алгоритмов — только люди, которым ты доверяешь.',
    color: '#A78BFA',
  },
  {
    icon: BarChart2,
    title: 'Статистика',
    desc: 'Твой читательский год в цифрах. График активности как на GitHub. Топ жанров и авторов.',
    color: '#34D399',
  },
]

export function FeaturesSection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-heading font-black text-5xl md:text-6xl uppercase mb-4">
            ЧТО ВНУТРИ
          </h2>
          <p className="font-body text-xl text-gray-600">
            Всё что нужно читателю — в одном месте
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="border-3 border-black p-6 bg-white transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
              style={{ boxShadow: '6px 6px 0px #000' }}
            >
              <div
                className="w-14 h-14 border-3 border-black flex items-center justify-center mb-4"
                style={{ backgroundColor: color, boxShadow: '3px 3px 0px #000' }}
              >
                <Icon size={24} color="#000" />
              </div>
              <h3 className="font-heading font-bold text-xl mb-2 uppercase">{title}</h3>
              <p className="font-body text-sm text-gray-700 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
