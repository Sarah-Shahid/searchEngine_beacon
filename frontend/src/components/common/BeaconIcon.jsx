import React from 'react'

export default function BeaconIcon({ className = 'w-6 h-6', size = 24, color = '#1e40af' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Lighthouse Foundation */}
      <path d="M4 21h16" stroke={color} strokeWidth="2" strokeLinecap="round" />

      {/* Tower Body */}
      <path
        d="M7 21l2-11h6l2 11"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tower Band */}
      <path
        d="M8.5 15.5h7"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Gallery / Balcony */}
      <path d="M6 10h12" stroke={color} strokeWidth="2" strokeLinecap="round" />

      {/* Lantern Room */}
      <path
        d="M8 10V6.5h8V10"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Roof / Cupola */}
      <path
        d="M7.5 6.5l4.5-3.5 4.5 3.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Light Core */}
      <circle cx="12" cy="8.2" r="1.4" fill={color} />

      {/* Radiating Search Beams (Right) */}
      <path
        d="M17.5 6.5l3.5-2M18 8.2h3.5M17.5 10l3.5 2"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Radiating Search Beams (Left) */}
      <path
        d="M6.5 6.5l-3.5-2M6 8.2H2.5M6.5 10l-3.5 2"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}
