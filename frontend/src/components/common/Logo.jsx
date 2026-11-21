import React from 'react'
import { Link } from 'react-router-dom'

export default function Logo({ size = 'md', showBadge = true, linkTo = '/' }) {
  const sizeClasses = {
    sm: {
      box: 'w-7 h-7 rounded-lg',
      icon: 'w-4 h-4',
      text: 'text-lg',
      badge: 'text-[10px] px-1.5 py-0.5',
    },
    md: {
      box: 'w-9 h-9 rounded-xl',
      icon: 'w-5 h-5',
      text: 'text-xl',
      badge: 'text-xs px-2 py-0.5',
    },
    lg: {
      box: 'w-12 h-12 rounded-2xl',
      icon: 'w-6 h-6',
      text: 'text-3xl',
      badge: 'text-xs px-2.5 py-0.5',
    },
  }[size] || {
    box: 'w-9 h-9 rounded-xl',
    icon: 'w-5 h-5',
    text: 'text-xl',
    badge: 'text-xs px-2 py-0.5',
  }

  const content = (
    <div className="inline-flex items-center gap-2.5 group select-none">
      <div
        className={`${sizeClasses.box} bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-sky-400 flex items-center justify-center shadow-sm border border-blue-900/60 transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${sizeClasses.icon} transition-colors group-hover:text-sky-300`}
        >
          {/* Lighthouse / Beacon lighthouse ray icon */}
          <polygon points="12 2 15 8 9 8 12 2" fill="currentColor" fillOpacity="0.2" />
          <path d="M10 8h4l1.5 14H8.5L10 8z" />
          <path d="M7 14h10" />
          <circle cx="12" cy="5" r="1.5" fill="#38bdf8" />
          <line x1="12" y1="2" x2="12" y2="3" stroke="#38bdf8" />
          <line x1="5" y1="5" x2="8" y2="5" stroke="#38bdf8" strokeDasharray="1 1" />
          <line x1="16" y1="5" x2="19" y2="5" stroke="#38bdf8" strokeDasharray="1 1" />
        </svg>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`font-black tracking-tight text-slate-900 group-hover:text-blue-950 transition-colors ${sizeClasses.text}`}
        >
          BEACON
        </span>
        {showBadge && (
          <span
            className={`font-medium rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 ${sizeClasses.badge}`}
          >
            arXiv Engine
          </span>
        )}
      </div>
    </div>
  )

  if (linkTo) {
    return (
      <Link to={linkTo} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg">
        {content}
      </Link>
    )
  }

  return content
}
