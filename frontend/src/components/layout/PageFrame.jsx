import React from 'react'

export function PageFrame({ children }) {
  return (
    <div className="parchment-backdrop min-h-screen w-full p-2 sm:p-4 md:p-6 flex flex-col">
      <div className="archival-frame flex-1 w-full max-w-6xl mx-auto bg-parchment-100/45 flex flex-col justify-between relative">
        <div className="flex-1 flex flex-col">{children}</div>
        <footer className="border-t border-parchment-300/80 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
          <span className="font-mono tracking-wide">BEACON &bull; CS-250 NUST SEECS</span>
          <span>Inverted-Index &amp; Trie Retrieval Engine</span>
        </footer>
      </div>
    </div>
  )
}
