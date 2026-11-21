import React, { useState } from 'react'
import {
  X,
  Copy,
  Check,
  FileCode,
  FileText,
  ExternalLink,
  Calendar,
  User,
  History,
  Layers,
  BookOpen,
  Sparkles,
} from 'lucide-react'
import Button from '../common/Button'
import Badge, { getCategoryBadgeVariant } from '../common/Badge'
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

  const categoryList = (categories || '').split(/\s+/).filter(Boolean)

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
  primaryClass={${categoryList[0] || 'cs.AI'}}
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto glass-panel rounded-2xl border border-indigo-500/30 p-6 sm:p-8 shadow-2xl text-slate-100 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 border border-indigo-500/40 text-sky-300 font-mono text-xs font-semibold">
              <span>arXiv:{id}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
                title="Copy ID"
              >
                {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </span>

            {categoryList.map((cat) => (
              <Badge key={cat} variant={getCategoryBadgeVariant(cat)} size="md">
                {cat}
              </Badge>
            ))}

            <span className="text-xs text-indigo-300/80 font-mono ml-2">
              Doc #{doc_id}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Title */}
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
          {title}
        </h2>

        {/* Authors */}
        {authors && (
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3 text-xs">
            <User className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Authors &amp; Contributors
              </div>
              <div className="text-slate-200 font-medium text-sm mt-0.5">
                {authors}
              </div>
            </div>
          </div>
        )}

        {/* Metadata Details */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-white/5 border border-white/5">
            <span className="text-slate-400 block text-[11px]">Updated Date:</span>
            <span className="font-medium text-white flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              {update_date || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/5">
            <span className="text-slate-400 block text-[11px]">Submission Versions:</span>
            <span className="font-medium text-white flex items-center gap-1.5 mt-0.5">
              <History className="w-3.5 h-3.5 text-indigo-400" />
              {num_versions} Version{num_versions > 1 ? 's' : ''}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/5 col-span-2 sm:col-span-1">
            <span className="text-slate-400 block text-[11px]">Relevance Score:</span>
            <span className="font-semibold text-sky-400 font-mono flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
              {score ? score.toFixed(1) : 'Ranked'}
            </span>
          </div>
        </div>

        {/* Full Abstract */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Full Abstract</span>
          </h3>
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-300 text-sm leading-relaxed whitespace-pre-line font-serif">
            {abstract}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyBibtex}
              startIcon={
                copiedBibtex ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5 text-indigo-400" />
              }
              className="bg-white/5 border-white/20 text-slate-200 hover:bg-white/10 hover:border-white/30"
            >
              {copiedBibtex ? 'BibTeX Copied' : 'Cite as BibTeX'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyId}
              startIcon={<Copy className="w-3.5 h-3.5 text-slate-400" />}
              className="bg-white/5 border-white/20 text-slate-200 hover:bg-white/10 hover:border-white/30"
            >
              Copy arXiv ID
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              href={`https://arxiv.org/abs/${id}`}
              endIcon={<ExternalLink className="w-3 h-3" />}
              className="bg-white/10 text-white hover:bg-white/20 border-white/10"
            >
              arXiv.org
            </Button>

            <Button
              variant="indigo"
              size="sm"
              href={`https://arxiv.org/pdf/${id}.pdf`}
              startIcon={<FileText className="w-3.5 h-3.5" />}
            >
              Download PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
