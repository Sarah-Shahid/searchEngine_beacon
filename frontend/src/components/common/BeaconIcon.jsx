import React from 'react'

export default function BeaconIcon({
  className = 'w-6 h-6',
  size = 24,
  color,
  towerColor = '#0f172a',
  beamColor = '#2563eb',
}) {
  const tower = color || towerColor
  const beam = color || beamColor

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Foundation Platform */}
      <path
        d="M3.5 21h17"
        stroke={tower}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Tapered Lighthouse Tower */}
      <path
        d="M6.5 21l2-11h7l2 11"
        stroke={tower}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Structural Tower Mid-Band */}
      <path
        d="M8.2 15.5h7.6"
        stroke={tower}
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Balcony / Gallery Walkway */}
      <path
        d="M5.5 10h13"
        stroke={tower}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Lantern Housing Enclosure */}
      <path
        d="M7.5 10V6.5h9V10"
        stroke={tower}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Architectural Roof / Cupola */}
      <path
        d="M7.2 6.5l4.8-3.5 4.8 3.5"
        stroke={tower}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Luminous Core / Beacon Focal Point */}
      <circle cx="12" cy="8.2" r="1.5" fill={beam} />

      {/* Radiating Search Beams - Electric Blue */}
      <path
        d="M17.5 6l4-2M18.2 8.2h3.5M17.5 10.4l4 2"
        stroke={beam}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M6.5 6l-4-2M5.8 8.2H2.3M6.5 10.4l-4 2"
        stroke={beam}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  )
}
