import React, { forwardRef } from 'react'
import { X } from 'lucide-react'

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    startIcon = null,
    endIcon = null,
    onClear = null,
    value,
    size = 'md',
    className = '',
    inputClassName = '',
    shortcut = null,
    id,
    disabled = false,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  const sizeClasses = {
    sm: 'text-xs py-1.5 px-3',
    md: 'text-sm py-2 px-3.5',
    lg: 'text-base py-3 px-4',
  }[size] || 'text-sm py-2 px-3.5'

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size] || 'w-4 h-4'

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {startIcon && (
          <div
            className={`absolute left-3.5 flex items-center pointer-events-none text-slate-400 ${iconSizes}`}
          >
            {startIcon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          value={value}
          disabled={disabled}
          className={`w-full rounded-lg bg-white border transition-all duration-150 text-slate-900 placeholder:text-slate-400
            ${startIcon ? 'pl-10' : 'pl-3.5'}
            ${endIcon || onClear || shortcut ? 'pr-12' : 'pr-3.5'}
            ${sizeClasses}
            ${
              error
                ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 hover:border-slate-400'
            }
            disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
            focus:outline-none
            ${inputClassName}`}
          {...props}
        />

        <div className="absolute right-3 flex items-center gap-1.5 text-slate-400">
          {onClear && value && !disabled && (
            <button
              type="button"
              onClick={onClear}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              title="Clear text"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {shortcut && (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 border border-slate-200 rounded">
              {shortcut}
            </kbd>
          )}

          {endIcon && !onClear && <div className="pointer-events-none">{endIcon}</div>}
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-slate-500">{helperText}</p>}
    </div>
  )
})

export default Input
