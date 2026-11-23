import React from 'react'
import beaconLogo from '../../assets/beacon-logo.png'

export default function BeaconIcon({
  className = '',
  size = 36,
  style = {},
  alt = 'BEACON',
}) {
  return (
    <img
      src={beaconLogo}
      alt={alt}
      width={size}
      style={{ width: size, height: 'auto', ...style }}
      className={`inline-block object-contain select-none shrink-0 ${className}`}
      loading="eager"
    />
  )
}
