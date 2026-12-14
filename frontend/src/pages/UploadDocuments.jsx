import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  FileUp,
  Loader2,
  PenLine,
  Search,
} from 'lucide-react'
import { Header } from '../components/layout/Header'
import { PageFrame } from '../components/layout/PageFrame'
import {
  addDocumentManual,
  fetchRecentDocuments,
  uploadDocumentsFile,
} from '../services/documentService'
import { fetchCorpusStats, resolvePaperUrl } from '../services/searchService'

const INITIAL_FORM = {
  title: '',
  abstract: '',
  authors: '',
  categories: '',
  update_date: new Date().toISOString().split('T')[0],
  id: '',
  url: '',
}

export function UploadDocuments() {
  const [activeTab, setActiveTab] = useState('file')
  const [selectedFile, setSelectedFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successInfo, setSuccessInfo] = useState(null)

  const [stats, setStats] = useState(null)
  const [recentDocs, setRecentDocs] = useState([])
  const [loadingCorpus, setLoadingCorpus] = useState(true)
  const fileInputRef = useRef(null)

  const refreshCorpus = useCallback(async () => {
    try {
      const [statsRes, docsRes] = await Promise.all([
        fetchCorpusStats(),
        fetchRecentDocuments(20),
      ])
      setStats(statsRes)
      setRecentDocs(docsRes.documents || [])
    } catch {
      // Errors on individual submit actions are surfaced cleanly
    } finally {
      setLoadingCorpus(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchCorpusStats(), fetchRecentDocuments(20)])
      .then(([statsRes, docsRes]) => {
        if (!cancelled) {
          setStats(statsRes)
          setRecentDocs(docsRes.documents || [])
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingCorpus(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleFileSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessInfo(null)
    setProgress(0)
    setSubmitting(true)
    try {
      const res = await uploadDocumentsFile(selectedFile, setProgress)
      setSuccessInfo({
        message: `Indexed ${res.count} ${res.count === 1 ? 'document' : 'documents'} in ${res.took_ms} ms.`,
        docIds: res.added || [],
      })
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      await refreshCorpus()
    } catch (err) {
      setError(err.message || 'File upload failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleManualSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessInfo(null)
    setSubmitting(true)
    try {
      const res = await addDocumentManual(form)
      const firstWord = (form.title || form.abstract).trim().split(/\s+/)[0] || ''
      setSuccessInfo({
        message: `Indexed document #${res.doc_id} (${res.id}) in ${res.took_ms} ms.`,
        docIds: [res.doc_id],
        suggestedQuery: firstWord,
      })
      setForm({
        ...INITIAL_FORM,
        update_date: new Date().toISOString().split('T')[0],
      })
      await refreshCorpus()
    } catch (err) {
      setError(err.message || 'Failed to index document.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageFrame>
      <Header showSearch={false} />

      <main className="flex-1 px-4 sm:px-8 py-8 max-w-5xl mx-auto w-full space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-burgundy-700">
            Add &amp; Manage Documents
          </h1>
          <p className="mt-1.5 font-serif text-sm sm:text-base text-ink-700">
            Dynamically index new papers via JSON/JSONL, plain text (.txt), or manual entry.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <section className="lg:col-span-2 bg-parchment-50 border border-parchment-400 p-5 sm:p-6 shadow-xs">
            <div className="flex border-b border-parchment-300 mb-5 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('file')
                  setError('')
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'file'
                    ? 'border-burgundy-700 text-burgundy-700 font-semibold'
                    : 'border-transparent text-ink-500 hover:text-ink-900'
                }`}
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('manual')
                  setError('')
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'manual'
                    ? 'border-burgundy-700 text-burgundy-700 font-semibold'
                    : 'border-transparent text-ink-500 hover:text-ink-900'
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Manual Entry</span>
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3.5 bg-red-50/80 border border-burgundy-700 text-sm text-burgundy-900 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-burgundy-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successInfo && (
              <div
                role="status"
                className="mb-4 p-3.5 bg-emerald-50/85 border border-emerald-700/50 text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{successInfo.message}</span>
                </div>
                {successInfo.suggestedQuery && (
                  <Link
                    to={`/search?q=${encodeURIComponent(successInfo.suggestedQuery)}`}
                    className="inline-flex items-center gap-1 font-mono text-xs uppercase text-burgundy-700 underline"
                  >
                    <Search className="w-3 h-3" />
                    <span>Search It</span>
                  </Link>
                )}
              </div>
            )}

            {activeTab === 'file' ? (
              <form onSubmit={handleFileSubmit} className="space-y-4">
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragActive(false)
                    const file = e.dataTransfer.files?.[0]
                    if (file) setSelectedFile(file)
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                    dragActive
                      ? 'border-burgundy-700 bg-parchment-200/50'
                      : 'border-parchment-400 hover:border-burgundy-700 bg-parchment-100/40'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,.jsonl,.txt"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <FileText className="w-8 h-8 mx-auto text-burgundy-700/80 mb-2" />
                  <p className="font-serif text-sm sm:text-base text-ink-900">
                    {selectedFile ? (
                      <span className="font-semibold text-burgundy-700">
                        {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                      </span>
                    ) : (
                      'Drop a .json, .jsonl, or .txt file here, or click to browse'
                    )}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-500">
                    Supports single arXiv JSON objects, JSON arrays, JSONL batches, or plain text
                  </p>
                </div>

                {submitting && progress > 0 && (
                  <div className="w-full h-2 bg-parchment-200 overflow-hidden">
                    <div
                      className="h-full bg-burgundy-700 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedFile}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 disabled:cursor-not-allowed text-parchment-50 font-mono text-xs uppercase tracking-widest cursor-pointer transition-colors"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Indexing...' : 'Upload & Index'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Paper title"
                    className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-serif text-sm focus:outline-none focus:border-burgundy-700"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                    Abstract / Content *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.abstract}
                    onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                    placeholder="Paste abstract or full document text..."
                    className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-serif text-sm focus:outline-none focus:border-burgundy-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                      Authors
                    </label>
                    <input
                      type="text"
                      value={form.authors}
                      onChange={(e) => setForm({ ...form, authors: e.target.value })}
                      placeholder="e.g. A. Turing, G. Hopper"
                      className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-serif text-sm focus:outline-none focus:border-burgundy-700"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                      Categories
                    </label>
                    <input
                      type="text"
                      value={form.categories}
                      onChange={(e) => setForm({ ...form, categories: e.target.value })}
                      placeholder="e.g. cs.IR cs.DS"
                      className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-mono text-sm focus:outline-none focus:border-burgundy-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                      Update Date
                    </label>
                    <input
                      type="date"
                      value={form.update_date}
                      onChange={(e) => setForm({ ...form, update_date: e.target.value })}
                      className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-mono text-sm focus:outline-none focus:border-burgundy-700"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                      arXiv ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.id}
                      onChange={(e) => setForm({ ...form, id: e.target.value })}
                      placeholder="e.g. 1706.03762"
                      className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-mono text-sm focus:outline-none focus:border-burgundy-700"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs uppercase text-ink-700 mb-1">
                      Source URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.url}
                      onChange={(e) => setForm({ ...form, url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-parchment-100/50 border border-parchment-400 font-mono text-sm focus:outline-none focus:border-burgundy-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 text-parchment-50 font-mono text-xs uppercase tracking-widest cursor-pointer transition-colors"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Indexing...' : 'Add Document'}</span>
                </button>
              </form>
            )}
          </section>

          <aside className="bg-parchment-50 border border-parchment-400 p-5 space-y-4 shadow-xs">
            <h2 className="font-display text-base font-bold text-burgundy-700 border-b border-parchment-300 pb-2">
              Index Status
            </h2>
            {loadingCorpus ? (
              <p className="font-mono text-xs text-ink-500">Loading live stats...</p>
            ) : stats ? (
              <dl className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between">
                  <dt className="text-ink-500">Total Papers</dt>
                  <dd className="font-semibold text-ink-900">
                    {stats.total_papers.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Base Index</dt>
                  <dd className="text-ink-900">{stats.base_papers.toLocaleString()}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Added Dynamically</dt>
                  <dd className="text-burgundy-700 font-semibold">
                    {stats.delta_papers.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Vocabulary</dt>
                  <dd className="text-ink-900">{stats.vocab_size.toLocaleString()} words</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Semantic Search</dt>
                  <dd className="text-ink-900">
                    {stats.semantic_enabled ? 'Enabled (GloVe)' : 'Off (no GloVe file)'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="font-serif text-xs text-burgundy-700">
                Backend API unreachable. Start the Python server to inspect or add documents.
              </p>
            )}

            <div className="pt-2 border-t border-parchment-300">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-ink-500 mb-2">
                Recently Added Documents
              </h3>
              {recentDocs.length === 0 ? (
                <p className="font-serif italic text-xs text-ink-500">
                  No dynamic documents added yet.
                </p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {recentDocs.map((doc) => (
                    <li
                      key={doc.doc_id}
                      className="text-xs border-b border-parchment-200 pb-2 last:border-b-0"
                    >
                      <a
                        href={resolvePaperUrl(doc)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-serif text-link-blue hover:text-burgundy-700 hover:underline inline-flex items-baseline gap-1"
                      >
                        <span className="line-clamp-2">{doc.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <div className="font-mono text-[10px] text-ink-500 mt-0.5">
                        #{doc.doc_id} &bull; {doc.id} &bull; {doc.update_date}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
    </PageFrame>
  )
}
