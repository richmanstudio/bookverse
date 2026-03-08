import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { authApi } from '../../api/auth'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'

export function LoginForm() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { addToast } = useUIStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await authApi.login(form)
      setAuth(data.user, data.access_token, data.refresh_token)
      addToast('Добро пожаловать!', 'success')
      navigate('/feed')
    } catch (err: any) {
      addToast(err.response?.data?.detail || 'Неверный email или пароль', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Email"
        type="email"
        placeholder="your@email.com"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />
      <Input
        label="Пароль"
        type="password"
        placeholder="Ваш пароль"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />

      <div className="bg-yellow border-3 border-black p-3 text-sm font-body">
        <strong>Тестовые аккаунты:</strong> anna_reads, ivan_pages, maria_lit<br />
        Пароль: <code className="font-bold">Test123!@</code>
      </div>

      <Button type="submit" loading={loading} size="lg" className="w-full justify-center">
        Войти
      </Button>

      <p className="text-center font-body text-sm">
        Нет аккаунта?{' '}
        <Link to="/register" className="font-bold underline hover:no-underline">
          Зарегистрироваться
        </Link>
      </p>
    </form>
  )
}
