import React from 'react'
import { ExternalLink, FileText } from 'lucide-react'
import { resolvePaperUrl, resolvePdfUrl } from '../../services/searchService'
import { HighlightedText } from '../../utils/highlighter'

export function SearchResultCard({ paper, query = '' }) {
  const sourceUrl = resolvePaperUrl(paper)
  const pdfUrl = resolvePdfUrl(paper)
  const isArxiv = sourceUrl.includes('arxiv.org/abs/')

  return (
    <article className="py-4 border-b border-parchment-300/70 last:border-b-0 group">
      <h2 className="font-display text-lg sm:text-[19px] leading-snug">
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link-blue hover:text-burgundy-700 underline decoration-link-blue/35 underline-offset-4 hover:decoration-burgundy-700 transition-colors inline-flex items-baseline gap-1.5"
        >
          <span>
            <HighlightedText text={paper.title} />
          </span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100 translate-y-[1px]" />
        </a>
      </h2>

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-link-olive">
        <span className="truncate max-w-full">
          {isArxiv ? `arxiv.org › abs › ${paper.id}` : sourceUrl}
        </span>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-500 font-serif italic">
        {paper.authors && (
          <span className="text-ink-700">
            <HighlightedText text={paper.authors} />
          </span>
        )}
        {paper.categories && (
          <>
            <span>&middot;</span>
            <span className="not-italic font-mono text-[11px] px-1.5 py-0.5 bg-parchment-200/70 border border-parchment-300 text-ink-700">
              {paper.categories}
            </span>
          </>
        )}
        {paper.update_date && (
          <>
            <span>&middot;</span>
            <span className="not-italic font-mono text-[11px]">{paper.update_date}</span>
          </>
        )}
        {typeof paper.score === 'number' && (
          <>
            <span>&middot;</span>
            <span className="not-italic font-mono text-[11px] text-burgundy-700">
              score {paper.score}
            </span>
          </>
        )}
      </div>

      {paper.snippet && (
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-ink-900/90 font-serif">
          <HighlightedText text={paper.snippet} query={query} />
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] font-mono tracking-wider uppercase">
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-burgundy-700 hover:underline"
        >
          <ExternalLink className="w-3 h-3" />
          <span>[ Open Original Paper ]</span>
        </a>
        {pdfUrl && (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-link-blue hover:underline"
          >
            <FileText className="w-3 h-3" />
            <span>[ PDF ]</span>
          </a>
        )}
      </div>
    </article>
  )
}
