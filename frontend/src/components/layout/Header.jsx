import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FilePlus2, Search } from 'lucide-react'
import { SearchBar } from '../search/SearchBar'

export function Header({
  initialQuery = '',
  onSearch,
  showSearch = true,
}) {
  const location = useLocation()
  const isUpload = location.pathname === '/upload'

  return (
    <header className="border-b border-parchment-300 bg-parchment-100/80 backdrop-blur-xs sticky top-0 z-30">
      <div className="px-4 sm:px-8 py-3.5 flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="group inline-flex flex-col leading-none focus:outline-none"
            aria-label="BEACON Home"
          >
            <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-burgundy-700 group-hover:text-burgundy-800 transition-colors">
              BEACON
            </span>
            <span className="font-mono text-[10px] tracking-[0.26em] text-ink-500 uppercase mt-0.5">
              Scholarly Search
            </span>
          </Link>

          <Link
            to={isUpload ? '/' : '/upload'}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-parchment-400 bg-parchment-50 text-ink-900 hover:border-burgundy-700 hover:text-burgundy-700 transition-colors"
          >
            {isUpload ? (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </>
            ) : (
              <>
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Add Docs</span>
              </>
            )}
          </Link>
        </div>

        {showSearch && (
          <div className="flex-1 max-w-2xl">
            <SearchBar
              key={initialQuery}
              variant="compact"
              initialQuery={initialQuery}
              onSearch={onSearch}
            />
          </div>
        )}

        <nav className="hidden md:flex items-center gap-3 ml-auto">
          <Link
            to={isUpload ? '/' : '/upload'}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${
              isUpload
                ? 'border-burgundy-700 bg-burgundy-700 text-parchment-50 hover:bg-burgundy-800'
                : 'border-parchment-400 bg-parchment-50 text-ink-900 hover:border-burgundy-700 hover:text-burgundy-700'
            }`}
          >
            {isUpload ? (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>Search Home</span>
              </>
            ) : (
              <>
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Add Documents</span>
              </>
            )}
          </Link>
        </nav>
      </div>
    </header>
  )
}
