import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Loader2, Sparkles, ArrowRight } from 'lucide-react'
import Button from '../common/Button'
import AutocompleteDropdown from './AutocompleteDropdown'
import { useDebounce } from '../../hooks/useDebounce'
import { fetchAutocomplete } from '../../services/searchService'

export default function SearchBar({
  initialQuery = '',
  onSearch,
  placeholder = 'Search 55,000+ research papers by topic, title, author, or category...',
  isLoading = false,
  autoFocus = false,
  showAutocomplete = true,
  className = '',
}) {
  const [query, setQuery] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [tookMs, setTookMs] = useState(0)

  const debouncedQuery = useDebounce(query, 180)
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    if (!showAutocomplete) return

    const trimmed = (debouncedQuery || '').trim()
    if (!trimmed || trimmed.length < 2) {
      setSuggestions([])
      setIsOpen(false)
      setIsLoadingSuggestions(false)
      return
    }

    let isMounted = true
    setIsLoadingSuggestions(true)

    fetchAutocomplete(trimmed)
      .then((data) => {
        if (!isMounted) return
        setSuggestions(data.suggestions || [])
        setTookMs(data.took_ms || 0)
        setIsOpen(true)
        setSelectedIndex(-1)
      })
      .catch((err) => {
        console.error('[SearchBar] Autocomplete error:', err)
        if (isMounted) setSuggestions([])
      })
      .finally(() => {
        if (isMounted) setIsLoadingSuggestions(false)
      })

    return () => {
      isMounted = false
    }
  }, [debouncedQuery, showAutocomplete])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = (overrideQuery) => {
    const target = overrideQuery !== undefined ? overrideQuery : query
    const trimmed = (target || '').trim()
    setIsOpen(false)
    if (onSearch && trimmed) {
      onSearch(trimmed)
    }
  }

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmit()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          const chosen = suggestions[selectedIndex]
          setQuery(chosen)
          handleSubmit(chosen)
        } else {
          handleSubmit()
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        break
      default:
        break
    }
  }

  const handleSelectSuggestion = (suggestion) => {
    setQuery(suggestion)
    handleSubmit(suggestion)
  }

  const handleClear = () => {
    setQuery('')
    setSuggestions([])
    setIsOpen(false)
    if (inputRef.current) inputRef.current.focus()
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
        className="relative flex items-center w-full rounded-2xl glowing-search-box p-1.5 sm:p-2 transition-all"
      >
        <div className="pl-3.5 pr-2 text-indigo-400 flex items-center pointer-events-none">
          {isLoadingSuggestions || isLoading ? (
            <Loader2 className="w-5 h-5 text-sky-400 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-sky-400" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!isOpen && e.target.value.trim().length >= 2) {
              setIsOpen(true)
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0 && query.trim().length >= 2) {
              setIsOpen(true)
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          disabled={isLoading}
          className="flex-1 bg-transparent border-none text-white placeholder:text-slate-400 text-sm sm:text-base focus:outline-none py-2 px-2"
          autoComplete="off"
          spellCheck="false"
        />

        <div className="flex items-center gap-1.5 pr-1.5">
          {query && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Clear search query"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <Button
            type="submit"
            variant="indigo"
            size="md"
            disabled={isLoading || !query.trim()}
            isLoading={isLoading}
            endIcon={<ArrowRight className="w-4 h-4" />}
            className="rounded-xl px-4 py-2 font-semibold shadow-md shadow-indigo-600/30"
          >
            Search
          </Button>
        </div>
      </form>

      {/* Autocomplete Dropdown */}
      {showAutocomplete && isOpen && (
        <AutocompleteDropdown
          suggestions={suggestions}
          prefix={query}
          selectedIndex={selectedIndex}
          isLoading={isLoadingSuggestions}
          tookMs={tookMs}
          onSelect={handleSelectSuggestion}
        />
      )}
    </div>
  )
}
