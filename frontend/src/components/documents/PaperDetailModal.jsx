import React, { useState } from 'react'
import {
  X,
  Copy,
  Check,
  FileCode,
  FileText,
  ExternalLink,
  BookOpen,
} from 'lucide-react'
import { useToast } from '../common/Toast'

export default function PaperDetailModal({ paper, isOpen, onClose }) {
  if (!isOpen || !paper) return null

  const toast = useToast()
  const [copiedId, setCopiedId] = useState(false)
  const [copiedBibtex, setCopiedBibtex] = useState(false)

  const {
    doc_id,
    id,
    title,
    abstract,
    categories = '',
    authors = '',
    update_date,
    score,
    num_versions = 1,
  } = paper

  const handleCopyId = () => {
    navigator.clipboard.writeText(id)
    setCopiedId(true)
    toast.success(`Copied arXiv ID: ${id}`)
    setTimeout(() => setCopiedId(false), 2000)
  }

  const generateBibtex = () => {
    const year = update_date ? update_date.substring(0, 4) : '2024'
    const cleanAuthors = (authors || 'Unknown Authors').replace(/,/g, ' and')
    const key = `beacon_${id.replace(/[^a-zA-Z0-9]/g, '_')}`
    return `@article{${key},
  title={${title}},
  author={${cleanAuthors}},
  journal={arXiv preprint arXiv:${id}},
  year={${year}},
  eprint={${id}},
  archivePrefix={arXiv},
  primaryClass={${(categories || '').split(' ')[0] || 'cs.AI'}}
}`
  }

  const handleCopyBibtex = () => {
    navigator.clipboard.writeText(generateBibtex())
    setCopiedBibtex(true)
    toast.success('BibTeX citation copied to clipboard')
    setTimeout(() => setCopiedBibtex(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xl text-slate-900 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
              arXiv:{id}
            </span>
            {categories && (
              <span className="text-xs text-slate-500 font-mono">
                [{categories}]
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
          {title}
        </h2>

        {/* Authors */}
        {authors && (
          <div className="text-sm text-slate-700 font-medium">
            {authors}
          </div>
        )}

        {/* Date and versions */}
        <div className="text-xs text-slate-500 flex items-center gap-3">
          {update_date && <span>Updated: {update_date}</span>}
          <span>&bull;</span>
          <span>Versions: {num_versions}</span>
          {score !== undefined && (
            <>
              <span>&bull;</span>
              <span>Relevance Score: {score.toFixed(1)}</span>
            </>
          )}
        </div>

        {/* Abstract */}
        <div className="space-y-1.5 pt-2">
          <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
            Abstract
          </h3>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm leading-relaxed whitespace-pre-line">
            {abstract}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBibtex}
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedBibtex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <FileCode className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copiedBibtex ? 'BibTeX Copied' : 'Cite as BibTeX'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyId}
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              <span>Copy ID</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`https://arxiv.org/abs/${id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium inline-flex items-center gap-1 transition-colors"
            >
              <span>arXiv</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={`https://arxiv.org/pdf/${id}.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium inline-flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
