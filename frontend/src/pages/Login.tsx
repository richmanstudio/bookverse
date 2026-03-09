import { Link } from 'react-router-dom'
import { LoginForm } from '../components/auth/LoginForm'

export function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#A78BFA' }}>
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading font-black text-4xl text-black">BOOKVERSE</Link>
          <p className="font-body text-sm mt-1 font-medium">Добро пожаловать обратно!</p>
        </div>
        <div className="bg-white border-3 border-black p-8" style={{ boxShadow: '8px 8px 0px #000' }}>
          <h1 className="font-heading font-black text-2xl uppercase mb-6">Войти</h1>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
