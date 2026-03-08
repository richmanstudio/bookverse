interface PasswordStrengthProps {
  password: string
}

function getStrength(password: string): { score: number; label: string; color: string } {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[!@#$%^&*]/.test(password)) score++

  if (score <= 1) return { score, label: 'Слабый', color: '#FF6B6B' }
  if (score <= 2) return { score, label: 'Средний', color: '#FBBF24' }
  if (score <= 3) return { score, label: 'Хороший', color: '#A78BFA' }
  if (score <= 4) return { score, label: 'Сильный', color: '#34D399' }
  return { score, label: 'Отличный', color: '#34D399' }
}

const REQUIREMENTS = [
  { label: 'Минимум 8 символов', test: (p: string) => p.length >= 8 },
  { label: '1 заглавная буква', test: (p: string) => /[A-Z]/.test(p) },
  { label: '1 строчная буква', test: (p: string) => /[a-z]/.test(p) },
  { label: '1 цифра', test: (p: string) => /\d/.test(p) },
  { label: '1 спецсимвол (!@#$%^&*)', test: (p: string) => /[!@#$%^&*]/.test(p) },
]

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null
  const { score, label, color } = getStrength(password)

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-2 flex-1 border-2 border-black transition-colors"
            style={{ backgroundColor: i <= score ? color : '#e5e7eb' }}
          />
        ))}
      </div>
      <div className="text-xs font-bold mb-2" style={{ color }}>
        {label}
      </div>
      <div className="grid grid-cols-1 gap-0.5">
        {REQUIREMENTS.map(({ label, test }) => (
          <div key={label} className="flex items-center gap-1 text-xs">
            <span className={test(password) ? 'text-green-600' : 'text-gray-400'}>
              {test(password) ? '✓' : '○'}
            </span>
            <span className={test(password) ? 'text-green-700 font-medium' : 'text-gray-500'}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
