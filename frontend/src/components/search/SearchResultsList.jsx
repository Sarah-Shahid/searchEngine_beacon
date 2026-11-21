import React, { useState } from 'react'
import {
  FileText,
  Calendar,
  User,
  ExternalLink,
  Sparkles,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  Tag,
} from 'lucide-react'
import Badge, { getCategoryBadgeVariant } from '../common/Badge'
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

  // Generate page numbers window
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
    window.scrollTo({ top: 300, behavior: 'smooth' })
  }

  return (
    <div className="w-full space-y-6">
      {/* Results Header: Stats & Sorting */}
      <div className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs border border-white/10">
        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <span>
            About <strong className="text-white font-bold">{totalResults.toLocaleString()}</strong> results
          </span>
          <span className="text-slate-500">&bull;</span>
          <span className="text-indigo-300 font-mono">
            ({(tookMs / 1000).toFixed(2)} seconds)
          </span>
          <span className="text-slate-500">&bull;</span>
          <span className="text-slate-400">
            Showing {startIndex}-{endIndex}
          </span>
        </div>

        {/* Semantic term tags & sorting */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {expandedTerms && expandedTerms.length > 0 && (
            <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-400" />
                <span>Expanded:</span>
              </span>
              <div className="flex gap-1">
                {expandedTerms.slice(0, 4).map((t, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono text-[10px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {onSortChange && (
            <div className="flex items-center gap-1.5 text-slate-400 text-xs">
              <ArrowUpDown className="w-3 h-3" />
              <span>Sort:</span>
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="relevance">Highest Score</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Results Cards List */}
      <div className="space-y-4">
        {results.map((paper, idx) => {
          const globalRank = (currentPage - 1) * pageSize + idx + 1
          const categoryList = (paper.categories || '').split(/\s+/).filter(Boolean)

          return (
            <div
              key={paper.doc_id || idx}
              className="glass-card p-5 sm:p-6 rounded-2xl relative overflow-hidden group"
            >
              {/* Header: Title and Rank */}
              <div className="flex items-start justify-between gap-4 mb-2">
                <h3
                  onClick={() => setSelectedPaper(paper)}
                  className="text-base sm:text-lg font-bold text-white group-hover:text-sky-300 transition-colors cursor-pointer leading-snug flex-1"
                >
                  <HighlightText text={paper.title} query={query} expandedTerms={expandedTerms} />
                </h3>

                <span className="shrink-0 px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono font-bold text-xs">
                  #{globalRank}
                </span>
              </div>

              {/* Metadata Badges Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300 mb-3 pt-1">
                {/* Doc ID */}
                <div className="flex items-center gap-1 font-mono text-slate-400 text-[11px]">
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Doc ID: {paper.doc_id}</span>
                </div>

                {/* arXiv ID */}
                <span className="font-mono text-sky-400 text-[11px] bg-slate-900 px-1.5 py-0.5 rounded border border-white/10">
                  arXiv:{paper.id}
                </span>

                {/* Publication Date */}
                {paper.update_date && (
                  <div className="flex items-center gap-1 text-slate-400 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{paper.update_date}</span>
                  </div>
                )}

                {/* Score */}
                {paper.score !== undefined && (
                  <div className="flex items-center gap-1 text-emerald-400 font-mono font-semibold text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>Score: {paper.score.toFixed(1)}</span>
                  </div>
                )}

                {/* Categories */}
                <div className="flex items-center gap-1">
                  {categoryList.slice(0, 3).map((cat) => (
                    <Badge key={cat} variant={getCategoryBadgeVariant(cat)} size="xs">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Authors */}
              {paper.authors && (
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-3 italic">
                  <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{paper.authors}</span>
                </div>
              )}

              {/* Abstract Snippet with Highlighting */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3 mb-4">
                <HighlightText text={paper.snippet} query={query} expandedTerms={expandedTerms} />
              </p>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedPaper(paper)}
                  className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>View Full Abstract &amp; Citation</span>
                </button>

                <div className="flex items-center gap-3">
                  <a
                    href={`https://arxiv.org/abs/${paper.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
                  >
                    <span>arXiv.org</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <a
                    href={`https://arxiv.org/pdf/${paper.id}.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 hover:text-white transition-colors font-medium"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="glass-panel p-4 rounded-xl flex items-center justify-between border border-white/10 select-none">
          <button
            type="button"
            onClick={() => handlePageClick(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {getPaginationNumbers().map((p, i) => {
              if (p === '...') {
                return (
                  <span key={`ellipsis-${i}`} className="px-2 py-1 text-xs text-slate-500">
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
                  className={`min-w-8 h-8 px-2 text-xs font-semibold rounded-lg transition-colors ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 border border-indigo-400'
                      : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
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
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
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
