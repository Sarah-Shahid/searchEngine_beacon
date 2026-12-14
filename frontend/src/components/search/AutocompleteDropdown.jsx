import React from 'react'
import { Search } from 'lucide-react'

export function AutocompleteDropdown({
  suggestions = [],
  activeIndex = -1,
  tookMs = null,
  inline = false,
  onSelect,
  onHover,
}) {
  if (!suggestions.length) {
    return null
  }

  return (
    <div
      role="listbox"
      aria-label="Autocomplete suggestions"
      className={`animate-fade-slide text-left bg-parchment-50 border border-parchment-400 divide-y divide-parchment-200 ${
        inline
          ? 'mt-2 shadow-xs'
          : 'absolute left-0 right-0 top-full mt-1.5 z-40 shadow-lg'
      }`}
    >
      <ul className="py-1">
        {suggestions.map((item, idx) => {
          const isActive = idx === activeIndex
          return (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => onHover?.(idx)}
                onMouseDown={(e) => {
                  // Prevent input blur before click registers
                  e.preventDefault()
                  onSelect(item)
                }}
                className={`w-full text-left px-3.5 py-2 flex items-center gap-2.5 text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-parchment-200/80 text-burgundy-700 font-medium'
                    : 'text-ink-900 hover:bg-parchment-100'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-parchment-500 shrink-0" />
                <span className="truncate font-serif">{item}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {tookMs !== null && (
        <div className="px-3.5 py-1 bg-parchment-100/70 flex items-center justify-end text-[11px] font-mono text-ink-500">
          <span>{tookMs} ms</span>
        </div>
      )}
    </div>
  )
}
