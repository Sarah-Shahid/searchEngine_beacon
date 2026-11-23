import React, { useState } from 'react'
import {
  FileText,
  ExternalLink,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react'
import { HighlightText } from '../../utils/highlighter'
import PaperDetailModal from '../documents/PaperDetailModal'

export default function SearchResultsList({
  results = [],
  query = '',
  totalResults = 0,
  tookMs = 0,
  expandedTerms = [],
  currentPage = 1,
  pageSize = 10,
  onPageChange,
  sort = 'relevance',
  onSortChange,
}) {
  const [selectedPaper, setSelectedPaper] = useState(null)
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize))
  const startIndex = totalResults === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(totalResults, currentPage * pageSize)

  const getPaginationNumbers = () => {
    const pages = []
    const delta = 2
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i)
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...')
      }
    }
    return pages
  }

  const handlePageClick = (p) => {
    if (p === '...' || p === currentPage || p < 1 || p > totalPages) return
    onPageChange(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 text-left">
      {/* Stats and sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 text-xs text-slate-500 gap-2">
        <div>
          About <strong className="text-slate-900 font-semibold">{totalResults.toLocaleString()}</strong> results{' '}
          <span className="text-slate-400">({(tookMs / 1000).toFixed(2)} seconds)</span>
        </div>

        {onSortChange && (
          <div className="flex items-center gap-1.5">
            <span>Sort by:</span>
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-white border border-slate-300 rounded px-2 py-0.5 text-xs text-slate-800 focus:outline-none focus:border-blue-700 cursor-pointer"
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Date (Newest)</option>
              <option value="oldest">Date (Oldest)</option>
            </select>
          </div>
        )}
      </div>

      {/* Results list */}
      <div className="space-y-5">
        {results.map((paper, idx) => {
          const globalRank = (currentPage - 1) * pageSize + idx + 1
          const year = paper.update_date ? paper.update_date.substring(0, 4) : ''

          return (
            <div
              key={paper.doc_id || idx}
              className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-2 shadow-2xs"
            >
              {/* Paper Title */}
              <h3 className="text-base sm:text-lg font-semibold leading-snug">
                <button
                  type="button"
                  onClick={() => setSelectedPaper(paper)}
                  className="text-blue-600 hover:text-blue-800 hover:underline text-left cursor-pointer font-bold transition-colors"
                >
                  <HighlightText text={paper.title} query={query} expandedTerms={expandedTerms} />
                </button>
              </h3>

              {/* Metadata line (Scholar style) */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                {paper.authors && (
                  <span className="text-slate-700 font-medium truncate max-w-md">
                    {paper.authors}
                  </span>
                )}
                {year && <span>&bull; {year}</span>}
                {paper.categories && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] border border-slate-200">
                    {paper.categories}
                  </span>
                )}
                <span className="font-mono text-slate-500 text-[11px]">
                  arXiv:{paper.id}
                </span>
                {paper.score !== undefined && (
                  <span className="text-slate-500 text-[11px]">
                    &bull; Score: {paper.score.toFixed(1)}
                  </span>
                )}
              </div>

              {/* Abstract snippet */}
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed line-clamp-3">
                <HighlightText text={paper.snippet} query={query} expandedTerms={expandedTerms} />
              </p>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedPaper(paper)}
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Abstract &amp; Citation</span>
                </button>

                <a
                  href={`https://arxiv.org/pdf/${paper.id}.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-600 font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>[PDF]</span>
                </a>

                <a
                  href={`https://arxiv.org/abs/${paper.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 ml-auto transition-colors"
                >
                  <span>arXiv</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 py-6 border-t border-slate-200 mt-6 select-none">
          <button
            type="button"
            onClick={() => handlePageClick(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1 mx-2">
            {getPaginationNumbers().map((p, i) => {
              if (p === '...') {
                return (
                  <span key={`ellipsis-${i}`} className="px-2 py-1 text-xs text-slate-400">
                    ...
                  </span>
                )
              }
              const isCurrent = p === currentPage
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePageClick(p)}
                  className={`min-w-8 h-8 px-2 text-xs font-medium rounded transition-colors ${
                    isCurrent
                      ? 'bg-blue-600 text-white font-bold shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => handlePageClick(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Detail Modal */}
      <PaperDetailModal
        paper={selectedPaper}
        isOpen={!!selectedPaper}
        onClose={() => setSelectedPaper(null)}
      />
    </div>
  )
}
