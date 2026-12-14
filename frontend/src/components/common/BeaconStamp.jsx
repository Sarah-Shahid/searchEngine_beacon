import React from 'react'

export function BeaconStamp({ className = '' }) {
  return (
    <div className={`select-none pointer-events-none ${className}`} aria-hidden="true">
      <div className="relative inline-flex items-center justify-center p-1.5 bg-parchment-50 border border-parchment-400 shadow-xs rotate-2">
        <div className="border border-dashed border-parchment-400/90 p-1.5">
          <svg
            width="40"
            height="48"
            viewBox="0 0 40 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M20 5L16.5 11H23.5L20 5Z" fill="#6B1D24" />
            <rect
              x="17"
              y="11"
              width="6"
              height="5"
              stroke="#6B1D24"
              strokeWidth="1.5"
              fill="#FCF8EE"
            />
            <path
              d="M16.5 16L14 35H26L23.5 16H16.5Z"
              stroke="#6B1D24"
              strokeWidth="1.6"
              fill="#F5ECD8"
            />
            <line x1="15.5" y1="22" x2="24.5" y2="22" stroke="#6B1D24" strokeWidth="1.2" />
            <line x1="14.8" y1="28" x2="25.2" y2="28" stroke="#6B1D24" strokeWidth="1.2" />
            <path
              d="M8 12.5L13.5 13.5M32 12.5L26.5 13.5M10 8L14.5 10.5M30 8L25.5 10.5"
              stroke="#8C7452"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              d="M7 39C11 36.5 15 41 20 39C25 37 29 41 33 39"
              stroke="#6B1D24"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M9 43C13 41 16 44 20 42.5C24 41 27 44 31 42.5"
              stroke="#8C7452"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
