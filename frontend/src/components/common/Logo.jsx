import React from 'react'
import BeaconIcon from './BeaconIcon'

export default function Logo({ size = 'md', onClick, className = '' }) {
  const isLg = size === 'lg'
  const isSm = size === 'sm'

  const iconSize = isLg ? 62 : isSm ? 28 : 36
  const titleClasses = isLg
    ? 'text-4xl sm:text-5xl font-black tracking-tight text-[#0c2856]'
    : isSm
    ? 'text-lg font-bold tracking-tight text-[#0c2856]'
    : 'text-2xl font-bold tracking-tight text-[#0c2856]'

  const content = (
    <div className={`inline-flex items-center gap-3.5 select-none ${className}`}>
      <div className="flex items-center justify-center shrink-0">
        <BeaconIcon size={iconSize} />
      </div>
      <span className={titleClasses}>
        BEACON
      </span>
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
