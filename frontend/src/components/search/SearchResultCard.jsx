import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, User, ExternalLink, Copy, Check, Sparkles, BookOpen } from 'lucide-react'
import Card from '../common/Card'
import Badge, { getCategoryBadgeVariant } from '../common/Badge'
import { HighlightText } from '../../utils/highlighter'

export default function SearchResultCard({ paper, query = '', expandedTerms = [] }) {
  const [copied, setCopied] = useState(false)

  const {
    doc_id,
    id,
    title,
    snippet,
    categories = '',
    authors = '',
    update_date,
    score,
  } = paper

  const categoryList = (categories || '').split(/\s+/).filter(Boolean)

  const handleCopyId = (e) => {
    e.preventDefault()
    e.stopPropagation()
    navigator.clipboard.writeText(id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card
      variant="default"
      hover={true}
      className="p-5 transition-all border-slate-200/90 hover:border-slate-300 group"
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* arXiv ID Badge with Copy trigger */}
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-mono text-[11px] font-medium">
            <span>arXiv:{id}</span>
            <button
              type="button"
              onClick={handleCopyId}
              className="text-slate-400 hover:text-slate-700 transition-colors ml-0.5 p-0.5 rounded focus:outline-none"
              title="Copy arXiv identifier"
            >
              {copied ? (
                <Check className="w-3 h-3 text-emerald-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>

          {/* Discipline Badges */}
          {categoryList.map((cat) => (
            <Badge key={cat} variant={getCategoryBadgeVariant(cat)} size="xs">
              {cat}
            </Badge>
          ))}
        </div>

        {/* Relevance Score & Date */}
        <div className="flex items-center gap-2 text-slate-400 text-[11px]">
          {score !== undefined && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100/80 text-indigo-700 font-semibold font-mono"
              title="Calculated retrieval relevance score"
            >
              <Sparkles className="w-3 h-3 text-indigo-500" />
              Score: {score}
            </span>
          )}

          {update_date && (
            <span className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3 h-3" />
              {update_date}
            </span>
          )}
        </div>
      </div>

      {/* Paper Title (Clickable) */}
      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors mb-2">
        <Link to={`/documents/${doc_id}`} className="focus:outline-none focus:underline">
          <HighlightText text={title} query={query} expandedTerms={expandedTerms} />
        </Link>
      </h3>

      {/* Authors list */}
      {authors && (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate italic">{authors}</span>
        </div>
      )}

      {/* Abstract Snippet */}
      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
        <HighlightText text={snippet} query={query} expandedTerms={expandedTerms} />
      </p>

      {/* Bottom Actions & External Links */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
        <Link
          to={`/documents/${doc_id}`}
          className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>View Full Abstract &amp; Details</span>
        </Link>

        <a
          href={`https://arxiv.org/abs/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700 transition-colors"
          title="Open official arXiv page"
        >
          <span>arXiv.org</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  )
}
