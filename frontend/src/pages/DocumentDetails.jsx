import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  User,
  Copy,
  Check,
  ExternalLink,
  FileText,
  FileCode,
  Share2,
  AlertCircle,
  Clock,
  Layers,
  History,
  Tag,
  BookOpen,
} from 'lucide-react'
import Button from '../components/common/Button'
import Card, { CardContent } from '../components/common/Card'
import Badge, { getCategoryBadgeVariant } from '../components/common/Badge'
import { Skeleton } from '../components/common/Skeleton'
import { useToast } from '../components/common/Toast'
import { getDocumentById } from '../services/documentService'

export default function DocumentDetails() {
  const { doc_id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [copiedId, setCopiedId] = useState(false)
  const [copiedBibtex, setCopiedBibtex] = useState(false)

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    setError(null)

    getDocumentById(doc_id)
      .then((data) => {
        if (!isMounted) return
        setDocument(data)
      })
      .catch((err) => {
        if (!isMounted) return
        console.error('[DocumentDetails] Failed to load doc:', err)
        setError(err.message || 'Failed to retrieve document details')
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [doc_id])

  const handleCopyId = () => {
    if (!document?.id) return
    navigator.clipboard.writeText(document.id)
    setCopiedId(true)
    toast.success(`Copied arXiv ID: ${document.id}`)
    setTimeout(() => setCopiedId(false), 2000)
  }

  const generateBibtex = () => {
    if (!document) return ''
    const year = document.update_date ? document.update_date.substring(0, 4) : '2024'
    const cleanAuthors = (document.authors || 'Unknown Authors').replace(/,/g, ' and')
    const key = `beacon_${document.id.replace(/[^a-zA-Z0-9]/g, '_')}`
    return `@article{${key},
  title={${document.title}},
  author={${cleanAuthors}},
  journal={arXiv preprint arXiv:${document.id}},
  year={${year}},
  eprint={${document.id}},
  archivePrefix={arXiv},
  primaryClass={${(document.categories || '').split(' ')[0]}}
}`
  }

  const handleCopyBibtex = () => {
    const bibtex = generateBibtex()
    navigator.clipboard.writeText(bibtex)
    setCopiedBibtex(true)
    toast.success('BibTeX citation copied to clipboard')
    setTimeout(() => setCopiedBibtex(false), 2000)
  }

  const categoryList = (document?.categories || '').split(/\s+/).filter(Boolean)

  return (
    <div className="flex-1 bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Results</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">
              Index Entry #{doc_id}
            </span>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <Card className="p-8 space-y-6 bg-white border-slate-200">
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-28 rounded-md" />
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
            <Skeleton className="h-10 w-4/5 rounded-lg" />
            <Skeleton className="h-5 w-1/2 rounded-md" />
            <div className="space-y-3 pt-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="p-8 text-center space-y-4 bg-white border-rose-200">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Document Unavailable</h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">{error}</p>
            <Button to="/" variant="secondary" size="sm">
              Return to Search
            </Button>
          </Card>
        )}

        {/* Document Content View */}
        {!loading && !error && document && (
          <div className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white border-slate-200 shadow-xs space-y-6">
              {/* Category Badges & Identifiers */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  {/* arXiv ID Badge */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 text-sky-300 font-mono text-xs font-semibold shadow-2xs">
                    <span>arXiv:{document.id}</span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="text-slate-400 hover:text-white transition-colors ml-1 p-0.5 rounded"
                      title="Copy arXiv identifier"
                    >
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {categoryList.map((cat) => (
                    <Badge key={cat} variant={getCategoryBadgeVariant(cat)} size="md">
                      {cat}
                    </Badge>
                  ))}
                </div>

                {/* Versions & Updated */}
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  {document.num_versions !== undefined && (
                    <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-mono">
                      <History className="w-3 h-3 text-slate-400" />
                      <span>{document.num_versions} version{document.num_versions > 1 ? 's' : ''}</span>
                    </span>
                  )}
                  {document.update_date && (
                    <span className="flex items-center gap-1 text-[11px]">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Updated {document.update_date}
                    </span>
                  )}
                </div>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {document.title}
              </h1>

              {/* Authors */}
              {document.authors && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <User className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Authors &amp; Contributors
                    </div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">
                      {document.authors}
                    </div>
                  </div>
                </div>
              )}

              {/* Abstract Body */}
              <div className="space-y-3 pt-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Abstract</span>
                </h2>
                <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line bg-slate-50/50 p-5 rounded-xl border border-slate-200/60 font-serif">
                  {document.abstract}
                </div>
              </div>

              {/* Version History Table if versions present */}
              {document.versions && document.versions.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Submission History</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {document.versions.map((ver, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center"
                      >
                        <span className="font-mono font-semibold text-indigo-700">
                          [{ver.version || `v${idx + 1}`}]
                        </span>
                        <span className="text-slate-500 font-mono text-[11px]">
                          {ver.created || document.update_date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons: BibTeX, PDF, and arXiv Link */}
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyBibtex}
                    startIcon={
                      copiedBibtex ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <FileCode className="w-3.5 h-3.5 text-indigo-600" />
                      )
                    }
                  >
                    {copiedBibtex ? 'BibTeX Copied' : 'Cite as BibTeX'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyId}
                    startIcon={
                      copiedId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )
                    }
                  >
                    Copy arXiv ID
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    href={`https://arxiv.org/abs/${document.id}`}
                    endIcon={<ExternalLink className="w-3 h-3" />}
                  >
                    arXiv Abstract
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    href={`https://arxiv.org/pdf/${document.id}.pdf`}
                    startIcon={<FileText className="w-3.5 h-3.5" />}
                  >
                    Download PDF
                  </Button>
                </div>
              </div>
            </Card>

            {/* Architecture Ingestion Note */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Retrieved via <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">data/index/doc_offsets.bin</code> binary offset seek in <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">docs.jsonl</code>.
                </span>
              </div>
              <span className="font-mono text-slate-400 hidden sm:inline">CS 250 DSA</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
