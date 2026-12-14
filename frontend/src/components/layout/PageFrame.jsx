import React from 'react'

export function PageFrame({ children }) {
  return (
    <div className="parchment-backdrop min-h-screen w-full p-2 sm:p-4 md:p-6 flex flex-col">
      <div className="archival-frame flex-1 w-full max-w-6xl mx-auto bg-parchment-100/45 flex flex-col relative">
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    </div>
  )
}
