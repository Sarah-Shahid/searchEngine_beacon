import React from 'react'
import BeaconIcon from './BeaconIcon'

export default function Logo({ size = 'md', orientation = 'horizontal', onClick }) {
  const isLg = size === 'lg'
  const isSm = size === 'sm'

  const iconSize = isLg ? 44 : isSm ? 22 : 28
  const textSize = isLg ? 'text-4xl sm:text-5xl font-extrabold tracking-tight' : isSm ? 'text-lg font-bold' : 'text-2xl font-bold'

  const content = (
    <div
      className={`inline-flex items-center gap-3 select-none ${
        orientation === 'vertical' ? 'flex-col justify-center' : 'flex-row'
      }`}
    >
      <div className="flex items-center justify-center text-blue-800">
        <BeaconIcon size={iconSize} color="#1e40af" />
      </div>

      <div className="flex items-center">
        <span className={`text-slate-900 ${textSize}`}>
          BEACON
        </span>
      </div>
    </div>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="focus:outline-none rounded cursor-pointer inline-block"
      >
        {content}
      </button>
    )
  }

  return (
    <a href="/" className="focus:outline-none rounded inline-block">
      {content}
    </a>
  )
}
