import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useDebounce } from '../../hooks/useDebounce'
import { fetchAutocomplete } from '../../services/searchService'
import { AutocompleteDropdown } from './AutocompleteDropdown'

export function SearchBar({
  variant = 'hero',
  initialQuery = '',
  onSearch,
  placeholder = 'e.g. quantum error correction or fourier transform',
  extraActions = null,
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState([])
  const [tookMs, setTookMs] = useState(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef(null)
  const skipNextFetchRef = useRef(false)
  const dismissedRef = useRef(false)

  const debouncedQuery = useDebounce(query, 110)

  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false
      return
    }
    const trimmed = (debouncedQuery || '').trim()
    if (!trimmed || dismissedRef.current) {
      return
    }

    let cancelled = false
    fetchAutocomplete(debouncedQuery, 5)
      .then((res) => {
        if (cancelled || dismissedRef.current) return
        setSuggestions(res?.suggestions || [])
        setTookMs(typeof res?.took_ms === 'number' ? res.took_ms : null)
        setActiveIndex(-1)
      })
      .catch(() => {
        if (cancelled) return
        setSuggestions([])
      })

    return () => {
      cancelled = true
    }
  }, [debouncedQuery])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const submitQuery = (text) => {
    const clean = (text ?? query).trim()
    dismissedRef.current = true
    setOpen(false)
    setActiveIndex(-1)
    if (!clean) return

    if (onSearch) {
      onSearch(clean)
    } else {
      navigate(`/search?q=${encodeURIComponent(clean)}&page=1`)
    }
  }

  const handleSelectSuggestion = (item) => {
    skipNextFetchRef.current = true
    dismissedRef.current = true
    setQuery(item)
    submitQuery(item)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      dismissedRef.current = true
      setOpen(false)
      setActiveIndex(-1)
      return
    }

    if (!open || suggestions.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault()
        submitQuery(query)
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelectSuggestion(suggestions[activeIndex])
      } else {
        submitQuery(query)
      }
    }
  }

  if (variant === 'compact') {
    return (
      <form
        ref={containerRef}
        onSubmit={(e) => {
          e.preventDefault()
          submitQuery(query)
        }}
        className="relative flex items-stretch gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onFocus={() => {
              dismissedRef.current = false
              setOpen(true)
            }}
            onChange={(e) => {
              const next = e.target.value
              dismissedRef.current = false
              setQuery(next)
              if (!next.trim()) {
                setSuggestions([])
                setTookMs(null)
                setActiveIndex(-1)
              }
              setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search papers"
            className="w-full h-10 pl-3.5 pr-8 bg-parchment-50 border border-parchment-400 text-sm text-ink-900 placeholder:text-ink-500/75 placeholder:italic font-serif focus:outline-none focus:border-burgundy-700 focus:ring-2 focus:ring-burgundy-700/15 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                dismissedRef.current = true
                setQuery('')
                setSuggestions([])
                setOpen(false)
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-500 hover:text-burgundy-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {open && (
            <AutocompleteDropdown
              suggestions={suggestions}
              activeIndex={activeIndex}
              tookMs={tookMs}
              onHover={setActiveIndex}
              onSelect={handleSelectSuggestion}
            />
          )}
        </div>
        <button
          type="submit"
          className="px-5 h-10 bg-burgundy-700 hover:bg-burgundy-800 active:scale-[0.99] text-parchment-50 font-mono text-xs tracking-widest uppercase transition-all cursor-pointer shrink-0"
        >
          Search
        </button>
      </form>
    )
  }

  return (
    <form
      ref={containerRef}
      onSubmit={(e) => {
        e.preventDefault()
        submitQuery(query)
      }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="query-box-frame p-3 sm:p-4 relative">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="font-mono text-xs sm:text-sm tracking-widest text-ink-700 uppercase shrink-0 select-none">
            Query:
          </span>
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              autoFocus
              onFocus={() => {
                dismissedRef.current = false
                setOpen(true)
              }}
              onChange={(e) => {
                const next = e.target.value
                dismissedRef.current = false
                setQuery(next)
                if (!next.trim()) {
                  setSuggestions([])
                  setTookMs(null)
                  setActiveIndex(-1)
                }
                setOpen(true)
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              aria-label="Search query"
              className="w-full h-10 sm:h-11 pl-3 pr-8 bg-parchment-50 border border-parchment-400 text-sm sm:text-base text-ink-900 placeholder:text-ink-500/75 placeholder:italic font-serif focus:outline-none focus:border-burgundy-700 focus:ring-2 focus:ring-burgundy-700/15 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  dismissedRef.current = true
                  setQuery('')
                  setSuggestions([])
                  setOpen(false)
                }}
                aria-label="Clear query"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-500 hover:text-burgundy-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        {open && (
          <AutocompleteDropdown
            inline
            suggestions={suggestions}
            activeIndex={activeIndex}
            tookMs={tookMs}
            onHover={setActiveIndex}
            onSelect={handleSelectSuggestion}
          />
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="submit"
          className="px-7 py-2.5 bg-burgundy-700 hover:bg-burgundy-800 active:scale-[0.99] text-parchment-50 font-mono text-xs tracking-[0.2em] uppercase border border-burgundy-900 shadow-sm transition-all cursor-pointer"
        >
          Search Papers
        </button>
        {extraActions}
      </div>
    </form>
  )
}
