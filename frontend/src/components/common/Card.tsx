import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  accent?: string
  onClick?: () => void
  hover?: boolean
}

export function Card({ children, className = '', accent, onClick, hover = false }: CardProps) {
  return (
    <div
      className={`border-3 border-black p-4 bg-white ${hover ? 'cursor-pointer transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_#000]' : ''} ${className}`}
      style={{ boxShadow: '6px 6px 0px #000', backgroundColor: accent || undefined }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
