import React from 'react'
import { Search, Sparkles, Clock, ArrowRight, CornerDownLeft } from 'lucide-react'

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

  // Highlight prefix in the suggestion string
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
        <strong className="text-indigo-600 font-bold underline decoration-indigo-300 decoration-2">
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
      className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in-50 duration-150 divide-y divide-slate-100"
    >
      {/* Autocomplete Header Bar */}
      <div className="px-3.5 py-1.5 bg-slate-50/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>Trie Prefix Matches</span>
        </div>
        {tookMs > 0 && <span>{tookMs} ms</span>}
      </div>

      {/* Loading state indicator */}
      {isLoading && (
        <div className="p-3 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span>Matching trie lexicon...</span>
        </div>
      )}

      {/* Suggestions List */}
      {!isLoading && suggestions.length > 0 && (
        <ul className="py-1 max-h-64 overflow-y-auto">
          {suggestions.map((suggestion, index) => {
            const isSelected = index === selectedIndex
            return (
              <li
                key={suggestion}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => {
                  e.preventDefault() // prevent input blur before click
                  onSelect(suggestion)
                }}
                className={`flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-indigo-50/80 text-indigo-950 font-medium'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {renderHighlighted(suggestion)}
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-400 opacity-0 group-hover:opacity-100 sm:opacity-100">
                  {isSelected && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-indigo-200 text-indigo-600 text-[10px] font-mono">
                      <span>press</span> <CornerDownLeft className="w-2.5 h-2.5" />
                    </span>
                  )}
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Empty Suggestions State */}
      {!isLoading && suggestions.length === 0 && prefix && (
        <div className="p-4 text-center text-xs text-slate-500">
          No prefix matches in the BEACON lexicon for <strong className="font-mono">"{prefix}"</strong>. Press <kbd className="px-1 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px]">Enter</kbd> to search entire 55,000 document inverted index.
        </div>
      )}

      {/* Keyboard navigation helper footer */}
      <div className="hidden sm:flex items-center justify-between px-3.5 py-1.5 bg-slate-50/60 text-[10px] text-slate-400 border-t border-slate-100">
        <span>Use &uarr; &darr; to navigate</span>
        <span>Esc to dismiss</span>
      </div>
    </div>
  )
}
