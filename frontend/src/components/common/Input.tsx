import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="font-heading font-bold text-sm text-black uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        className={`input-brutal ${error ? 'border-coral focus:shadow-none' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-red-600 text-sm font-medium">{error}</span>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="font-heading font-bold text-sm text-black uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        className={`input-brutal resize-none ${error ? 'border-coral' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-red-600 text-sm font-medium">{error}</span>}
    </div>
  )
}
