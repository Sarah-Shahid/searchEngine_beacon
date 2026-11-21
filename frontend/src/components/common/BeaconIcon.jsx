import React from 'react'

export default function BeaconIcon({ className = 'w-6 h-6', size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Core glow */}
        <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="1" />
          <stop offset="40%" stopColor="#6366F1" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
        </radialGradient>

        {/* Sweeping Beam Gradient */}
        <linearGradient id="beamGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#818CF8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0" />
        </linearGradient>

        {/* Outer Ring Gradient */}
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>

      {/* Ambient background glow circle */}
      <circle cx="24" cy="24" r="22" fill="url(#beaconGlow)" opacity="0.25" />

      {/* Sweeping searchlight radar cone */}
      <path
        d="M24 24 L44 8 A24 24 0 0 1 46 22 Z"
        fill="url(#beamGradient)"
        opacity="0.6"
      />

      {/* Outer segmented orbital ring */}
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke="url(#ringGrad)"
        strokeWidth="1.75"
        strokeDasharray="4 2 12 3"
        opacity="0.85"
      />

      {/* Middle pulse ring */}
      <circle
        cx="24"
        cy="24"
        r="13"
        stroke="#818CF8"
        strokeWidth="1.5"
        strokeDasharray="16 4"
        opacity="0.9"
      />

      {/* Four cardinal focus coordinate tick markers */}
      <line x1="24" y1="2" x2="24" y2="7" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      <line x1="24" y1="41" x2="24" y2="46" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
      <line x1="2" y1="24" x2="7" y2="24" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" />
      <line x1="41" y1="24" x2="46" y2="24" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />

      {/* Diagonal orbital ray */}
      <line x1="10" y1="10" x2="14" y2="14" stroke="#A855F7" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="34" y1="34" x2="38" y2="38" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

      {/* Core emitter nucleus */}
      <circle cx="24" cy="24" r="5.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
      <circle cx="24" cy="24" r="3" fill="#38BDF8" />
      <circle cx="23" cy="23" r="1" fill="#FFFFFF" />
    </svg>
  )
}
