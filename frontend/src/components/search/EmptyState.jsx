import React from 'react'
import { FileSearch, Sparkles, RefreshCw } from 'lucide-react'
import Button from '../common/Button'

export default function EmptyState({
  query = '',
  onReset,
  onSuggestionClick,
}) {
  const suggestions = [
    'data structures',
    'inverted index',
    'quantum error correction',
    'reinforcement learning',
    'graph neural networks',
  ]

  return (
    <div className="py-16 px-4 text-center max-w-lg mx-auto space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
        <FileSearch className="w-8 h-8" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-lg font-bold text-slate-900">
          No matching papers found
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We could not find any research publications matching{' '}
          <strong className="text-slate-900 font-mono">"{query}"</strong> in the arXiv corpus.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs text-slate-600">
        <h4 className="font-semibold text-slate-800">Search Suggestions:</h4>
        <ul className="list-disc list-inside space-y-1 text-slate-500">
          <li>Check that all words are spelled correctly.</li>
          <li>Try broader keywords (e.g. "neural networks" instead of specialized subfields).</li>
          <li>Search by arXiv category tags like <code className="text-indigo-600">cs.DS</code> or <code className="text-indigo-600">cs.AI</code>.</li>
          <li>Try single-word terms to expand inverted index postings.</li>
        </ul>
      </div>

      <div className="pt-2">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>Popular Research Queries</span>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSuggestionClick && onSuggestionClick(item)}
              className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50 transition-colors shadow-2xs font-medium"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {onReset && (
        <div className="pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            startIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  )
}
