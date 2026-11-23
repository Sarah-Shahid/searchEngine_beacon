import React from 'react'
import BeaconIcon from './BeaconIcon'

export default function Logo({ size = 'md', subtitle, onClick, className = '' }) {
  const isLg = size === 'lg'
  const isSm = size === 'sm'

  const iconSize = isLg ? 46 : isSm ? 22 : 28
  const titleClasses = isLg
    ? 'text-4xl sm:text-5xl font-black tracking-tight text-slate-900'
    : isSm
    ? 'text-lg font-bold tracking-tight text-slate-900'
    : 'text-2xl font-bold tracking-tight text-slate-900'

  const content = (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <div className="inline-flex items-center gap-3">
        <div className="flex items-center justify-center shrink-0">
          <BeaconIcon size={iconSize} />
        </div>
        <span className={titleClasses}>
          BEACON
        </span>
      </div>

      {subtitle && (
        <span className="text-xs sm:text-sm font-medium text-slate-500 tracking-normal mt-1.5 text-center">
          {subtitle}
        </span>
      )}
    </div>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="focus:outline-none rounded cursor-pointer inline-block text-left"
        aria-label="BEACON Home"
      >
        {content}
      </button>
    )
  }

  return (
    <a href="/" className="focus:outline-none rounded inline-block text-left" aria-label="BEACON Home">
      {content}
    </a>
  )
}
