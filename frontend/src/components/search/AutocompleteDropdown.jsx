import React from 'react'
import { Search, Sparkles, ArrowRight, CornerDownLeft } from 'lucide-react'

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
        <strong className="text-sky-400 font-bold underline decoration-sky-400/50 decoration-2">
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
      className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl rounded-xl border border-indigo-500/30 shadow-2xl overflow-hidden z-50 divide-y divide-white/10"
    >
      {/* Header bar */}
      <div className="px-3.5 py-1.5 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-sky-400" />
          <span>Trie Prefix Lexicon</span>
        </div>
        {tookMs > 0 && <span className="text-indigo-300">{tookMs} ms</span>}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="p-3 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <div className="w-3.5 h-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Searching trie vocabulary...</span>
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
                  e.preventDefault()
                  onSelect(suggestion)
                }}
                className={`flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-indigo-600/30 text-white font-medium border-l-2 border-sky-400'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                  {renderHighlighted(suggestion)}
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  {isSelected && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/10 text-sky-300 text-[10px] font-mono">
                      <span>select</span> <CornerDownLeft className="w-2.5 h-2.5" />
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Footer hint */}
      <div className="hidden sm:flex items-center justify-between px-3.5 py-1.5 bg-slate-950/60 text-[10px] text-slate-500">
        <span>Use &uarr; &darr; to navigate</span>
        <span>Press Enter to search</span>
      </div>
    </div>
  )
}
