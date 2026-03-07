import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base = 'font-heading font-bold border-3 border-black transition-all duration-100 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-black text-white hover:translate-x-1 hover:translate-y-1 hover:shadow-none',
    outline: 'bg-white text-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none',
    ghost: 'bg-transparent text-black border-transparent shadow-none hover:bg-black hover:text-white',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  const shadowClass = variant !== 'ghost' ? 'shadow-brutal' : ''

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${shadowClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Загрузка...
        </>
      ) : (
        children
      )}
    </button>
  )
}
