import React from 'react'

export function Card({
  children,
  className = '',
  hover = false,
  variant = 'default',
  onClick,
  ...props
}) {
  const variants = {
    default: 'bg-white border-slate-200/90 shadow-xs',
    muted: 'bg-slate-50/70 border-slate-200/80',
    flat: 'bg-white border-slate-200',
    elevated: 'bg-white border-slate-200 shadow-sm',
  }

  const hoverClass = hover
    ? 'hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer'
    : ''

  return (
    <div
      className={`rounded-xl border ${variants[variant] || variants.default} ${hoverClass} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={`p-5 pb-3 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '', as = 'h3', ...props }) {
  const Component = as
  return (
    <Component
      className={`text-base font-semibold text-slate-900 tracking-tight ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={`text-xs text-slate-500 mt-1 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  )
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={`p-5 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-3 bg-slate-50/60 border-t border-slate-100 rounded-b-xl flex items-center justify-between text-xs text-slate-500 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
