import React from 'react'
import { Clock, Sparkles, SlidersHorizontal, ArrowUpDown } from 'lucide-react'

export default function SearchStats({
  query = '',
  total = 0,
  tookMs = 0,
  expandedTerms = [],
  sort = 'relevance',
  onSortChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 text-xs">
      {/* Left: Results Count & Execution Time */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-700 font-medium">
          Found <strong className="text-slate-950 font-bold">{total.toLocaleString()}</strong> results
          {query && (
            <span>
              {' '}for <strong className="text-indigo-900 font-bold">"{query}"</strong>
            </span>
          )}
        </span>

        {tookMs !== undefined && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 font-mono text-[11px]">
            <Clock className="w-3 h-3 text-slate-400" />
            {tookMs} ms
          </span>
        )}
      </div>

      {/* Right: Semantic Term Expansions & Sorting */}
      <div className="flex flex-wrap items-center gap-3">
        {expandedTerms && expandedTerms.length > 0 && (
          <div className="hidden lg:flex items-center gap-1.5 text-slate-500 text-[11px]">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span>Expanded:</span>
            </span>
            <div className="flex items-center gap-1">
              {expandedTerms.map((term, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono text-[10px]"
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Sorting Dropdown */}
        {onSortChange && (
          <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
            <span className="text-slate-500 flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" />
              Sort:
            </span>
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:border-indigo-600 cursor-pointer shadow-2xs"
            >
              <option value="relevance">Highest Relevance</option>
              <option value="newest">Newest Updated</option>
              <option value="oldest">Oldest Updated</option>
            </select>
          </div>
        )}
      </div>
    </div>
  )
}
