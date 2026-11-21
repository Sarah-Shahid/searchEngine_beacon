import React from 'react'
import BeaconIcon from './BeaconIcon'

export default function Logo({ size = 'md', showBadge = true, linkTo = null, onClick }) {
  const sizeClasses = {
    sm: {
      iconSize: 22,
      text: 'text-lg',
      badge: 'text-[10px] px-1.5 py-0.5',
    },
    md: {
      iconSize: 30,
      text: 'text-xl',
      badge: 'text-xs px-2 py-0.5',
    },
    lg: {
      iconSize: 42,
      text: 'text-3xl sm:text-4xl',
      badge: 'text-xs px-2.5 py-0.5',
    },
  }[size] || {
    iconSize: 30,
    text: 'text-xl',
    badge: 'text-xs px-2 py-0.5',
  }

  const content = (
    <div className="inline-flex items-center gap-3 group select-none">
      <div className="relative flex items-center justify-center p-1 rounded-xl bg-gradient-to-br from-slate-900/90 to-blue-950/90 border border-indigo-500/30 shadow-lg shadow-indigo-950/40 transition-transform duration-300 group-hover:scale-105 group-hover:border-indigo-400/60">
        <BeaconIcon size={sizeClasses.iconSize} className="transition-transform duration-500 group-hover:rotate-45" />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span
            className={`font-black tracking-tight text-white transition-colors ${sizeClasses.text}`}
          >
            BEACON
          </span>
          {showBadge && (
            <span
              className={`font-semibold rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 ${sizeClasses.badge}`}
            >
              arXiv Search
            </span>
          )}
        </div>
      </div>
    </div>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg text-left cursor-pointer"
      >
        {content}
      </button>
    )
  }

  if (linkTo) {
    return (
      <a href={linkTo} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg">
        {content}
      </a>
    )
  }

  return content
}
