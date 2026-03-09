import { Link } from 'react-router-dom'
import { RegisterForm } from '../components/auth/RegisterForm'

export function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center py-8" style={{ backgroundColor: '#F472B6' }}>
      <div className="w-full max-w-lg px-4">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading font-black text-4xl text-black">BOOKVERSE</Link>
          <p className="font-body text-sm mt-1 font-medium">Создай свой читательский профиль</p>
        </div>
        <div className="bg-white border-3 border-black p-8" style={{ boxShadow: '8px 8px 0px #000' }}>
          <h1 className="font-heading font-black text-2xl uppercase mb-6">Создать аккаунт</h1>
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}
