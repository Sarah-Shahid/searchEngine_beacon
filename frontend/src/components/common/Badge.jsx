import React from 'react'
import { X } from 'lucide-react'

export function getCategoryBadgeVariant(cat = '') {
  if (cat.startsWith('cs.')) return 'indigo'
  if (cat.startsWith('stat.')) return 'blue'
  if (cat.startsWith('math.')) return 'emerald'
  if (cat.startsWith('physics.') || cat.startsWith('quant-ph')) return 'amber'
  return 'slate'
}

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
  onRemove = null,
  onClick = null,
}) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    blue: 'bg-sky-50 text-sky-700 border-sky-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/80',
    navy: 'bg-blue-950 text-sky-300 border-blue-900',
    outline: 'bg-transparent text-slate-600 border-slate-300',
  }

  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5 font-medium',
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
  }

  const clickableClass = onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-md border ${variants[variant] || variants.default} ${sizes[size] || sizes.sm} ${clickableClass} ${className}`}
    >
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="hover:opacity-75 focus:outline-none p-0.5 rounded"
          title="Remove"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  )
}
