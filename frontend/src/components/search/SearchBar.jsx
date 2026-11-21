import React, { useState, useEffect } from 'react'
import { Search, X, ArrowRight } from 'lucide-react'
import Button from '../common/Button'

export default function SearchBar({
  initialQuery = '',
  onSearch,
  placeholder = 'Search 55,000+ arXiv research papers by title, abstract, author, or category...',
  size = 'md',
  autoFocus = false,
  className = '',
}) {
  const [query, setQuery] = useState(initialQuery)

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  const handleSubmit = (e) => {
    e?.preventDefault()
    const trimmed = query.trim()
    if (onSearch) {
      onSearch(trimmed)
    }
  }

  const handleClear = () => {
    setQuery('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex items-center w-full bg-white rounded-xl border border-slate-300 shadow-xs hover:border-slate-400 focus-within:border-indigo-600 focus-within:ring-3 focus-within:ring-indigo-100 transition-all ${className}`}
    >
      <div className="pl-3.5 pr-2 text-slate-400 flex items-center pointer-events-none">
        <Search className="w-4 h-4 text-indigo-600" />
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="flex-1 bg-transparent border-none text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none py-2.5 px-1"
      />

      <div className="flex items-center gap-1.5 pr-2">
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Clear search query"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <Button
          type="submit"
          variant="primary"
          size="sm"
          className="shrink-0"
        >
          Search
        </Button>
      </div>
    </form>
  )
}
