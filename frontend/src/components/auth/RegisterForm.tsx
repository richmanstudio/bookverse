import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { PasswordStrength } from './PasswordStrength'
import { authApi } from '../../api/auth'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'

export function RegisterForm() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { addToast } = useUIStore()

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  function validate() {
    const e: Record<string, string> = {}
    if (!form.first_name.trim()) e.first_name = 'Введите имя'
    if (!form.last_name.trim()) e.last_name = 'Введите фамилию'
    if (!form.username.trim()) e.username = 'Введите username'
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username))
      e.username = 'Только латиница, цифры и _ (3-30 символов)'
    if (!form.email.trim()) e.email = 'Введите email'
    if (!form.password) e.password = 'Введите пароль'
    if (form.password !== form.confirm_password)
      e.confirm_password = 'Пароли не совпадают'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)
    try {
      const data = await authApi.register({
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        email: form.email,
        password: form.password,
      })
      setAuth(data.user, data.access_token, data.refresh_token)
      addToast('Добро пожаловать в BookVerse!', 'success')
      navigate('/feed')
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') {
        addToast(detail, 'error')
        if (detail.includes('Username')) setErrors({ username: detail })
        if (detail.includes('Email')) setErrors({ email: detail })
      } else if (Array.isArray(detail)) {
        const fieldErrors: Record<string, string> = {}
        detail.forEach((d: any) => {
          const field = d.loc?.[d.loc.length - 1]
          if (field) fieldErrors[field] = d.msg
        })
        setErrors(fieldErrors)
      } else {
        addToast('Ошибка регистрации', 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Фамилия"
          placeholder="Иванов"
          value={form.last_name}
          onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          error={errors.last_name}
        />
        <Input
          label="Имя"
          placeholder="Иван"
          value={form.first_name}
          onChange={(e) => setForm({ ...form, first_name: e.target.value })}
          error={errors.first_name}
        />
      </div>

      <Input
        label="Username"
        placeholder="ivan_reads"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
        error={errors.username}
      />

      <Input
        label="Email"
        type="email"
        placeholder="ivan@example.com"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        error={errors.email}
      />

      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-sm text-black uppercase tracking-wide">
          Пароль
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Минимум 8 символов"
            className={`input-brutal pr-12 ${errors.password ? 'border-red-500' : ''}`}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <span className="text-red-600 text-sm">{errors.password}</span>}
        <PasswordStrength password={form.password} />
      </div>

      <Input
        label="Подтверждение пароля"
        type="password"
        placeholder="Повторите пароль"
        value={form.confirm_password}
        onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
        error={errors.confirm_password}
      />

      <Button type="submit" loading={loading} size="lg" className="mt-2 w-full justify-center">
        Создать аккаунт
      </Button>

      <p className="text-center font-body text-sm">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="font-bold underline hover:no-underline">
          Войти
        </Link>
      </p>
    </form>
  )
}
