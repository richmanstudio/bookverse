interface ActivityGridProps {
  data: { date: string; count: number }[]
}

const MONTHS_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']

function getColor(count: number): string {
  if (count === 0) return '#f3f4f6'
  if (count === 1) return '#86efac'
  if (count === 2) return '#4ade80'
  if (count <= 4) return '#22c55e'
  return '#16a34a'
}

export function ActivityGrid({ data }: ActivityGridProps) {
  const weeks: { date: string; count: number }[][] = []
  let currentWeek: { date: string; count: number }[] = []

  data.forEach((day, i) => {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  })
  if (currentWeek.length > 0) {
    weeks.push(currentWeek)
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1" style={{ minWidth: 'max-content' }}>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day) => (
              <div
                key={day.date}
                className="w-3 h-3 border border-gray-300 cursor-default"
                style={{ backgroundColor: getColor(day.count) }}
                title={`${day.date}: ${day.count} книг`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-gray-400 font-body">Меньше</span>
        <div className="flex gap-1 items-center">
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className="w-3 h-3 border border-gray-300"
              style={{ backgroundColor: getColor(level === 0 ? 0 : level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 5) }}
            />
          ))}
        </div>
        <span className="text-xs text-gray-400 font-body">Больше</span>
      </div>
    </div>
  )
}
