import React from 'react'
import { Search, CornerDownLeft } from 'lucide-react'

export default function AutocompleteDropdown({
  suggestions = [],
  prefix = '',
  selectedIndex = -1,
  isLoading = false,
  tookMs = 0,
  onSelect,
}) {
  if (!prefix || (!isLoading && suggestions.length === 0)) {
    return null
  }

  const renderHighlighted = (item) => {
    const lowerItem = item.toLowerCase()
    const lowerPrefix = prefix.toLowerCase()
    const matchIdx = lowerItem.indexOf(lowerPrefix)

    if (matchIdx === -1) {
      return <span>{item}</span>
    }

    const before = item.substring(0, matchIdx)
    const matched = item.substring(matchIdx, matchIdx + prefix.length)
    const after = item.substring(matchIdx + prefix.length)

    return (
      <span className="truncate">
        {before}
        <strong className="text-blue-800 font-bold">
          {matched}
        </strong>
        {after}
      </span>
    )
  }

  return (
    <div
      role="listbox"
      aria-label="Search suggestions"
      className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden z-50 text-left py-1"
    >
      {/* Loading state */}
      {isLoading && (
        <div className="p-3 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <div className="w-3.5 h-3.5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
          <span>Searching...</span>
        </div>
      )}

      {/* Suggestions List */}
      {!isLoading && suggestions.length > 0 && (
        <ul className="max-h-64 overflow-y-auto">
          {suggestions.map((suggestion, index) => {
            const isSelected = index === selectedIndex
            return (
              <li
                key={suggestion}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => {
                  e.preventDefault()
                  onSelect(suggestion)
                }}
                className={`flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-slate-100 text-blue-900 font-medium'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-800' : 'text-slate-400'}`} />
                  {renderHighlighted(suggestion)}
                </div>

                {isSelected && (
                  <span className="text-[11px] text-slate-400 font-mono hidden sm:inline-block">
                    Enter
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
