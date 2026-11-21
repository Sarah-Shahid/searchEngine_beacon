import React, { useState, useRef } from 'react'
import {
  UploadCloud,
  FileText,
  FileCode,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Hash,
  FilePlus,
  ArrowRight,
  Layers,
} from 'lucide-react'
import Button from '../common/Button'
import Input from '../common/Input'
import { useToast } from '../common/Toast'
import { uploadDocumentsFile, addDocumentManual } from '../../services/uploadService'

export default function UploadTab({ onDocumentAdded }) {
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [mode, setMode] = useState('batch') // 'batch' | 'manual'

  // Batch upload state
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadPhase, setUploadPhase] = useState('')
  const [batchError, setBatchError] = useState(null)
  const [batchResult, setBatchResult] = useState(null)

  // Manual entry state
  const [manualData, setManualData] = useState({
    title: '',
    abstract: '',
    categories: 'cs.DS',
    authors: '',
    update_date: new Date().toISOString().split('T')[0],
  })
  const [manualLoading, setManualLoading] = useState(false)
  const [manualError, setManualError] = useState(null)
  const [manualResult, setManualResult] = useState(null)

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const validateFile = (file) => {
    setBatchError(null)
    setBatchResult(null)
    setUploadProgress(0)

    if (!file) return

    const validExts = ['.json', '.jsonl', '.txt', '.pdf']
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!validExts.includes(ext)) {
      setBatchError(`Invalid format "${ext}". Supports .json, .jsonl, .txt, and .pdf files.`)
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setBatchError('File exceeds 50 MB safety limit.')
      return
    }

    setSelectedFile(file)
  }

  const handleBatchUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setBatchError(null)
    setUploadProgress(15)
    setUploadPhase('Uploading file payload...')

    try {
      setTimeout(() => {
        setUploadProgress(50)
        setUploadPhase('Tokenizing text with shared tokenizer...')
      }, 400)

      setTimeout(() => {
        setUploadProgress(85)
        setUploadPhase('Updating in-memory delta inverted index...')
      }, 800)

      const response = await uploadDocumentsFile(selectedFile)

      setUploadProgress(100)
      setUploadPhase('Complete!')
      setBatchResult(response)
      toast.success(`Indexed ${response.count} document${response.count > 1 ? 's' : ''}!`)
      if (onDocumentAdded) onDocumentAdded()
    } catch (err) {
      console.error('[UploadTab] Upload failed:', err)
      setBatchError(err.message || 'File upload failed.')
      toast.error('Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleManualSubmit = async (e) => {
    e.preventDefault()
    setManualError(null)

    if (!manualData.title.trim()) {
      setManualError('Paper title is required.')
      return
    }
    if (!manualData.abstract.trim()) {
      setManualError('Paper abstract is required.')
      return
    }

    setManualLoading(true)
    try {
      const response = await addDocumentManual(manualData)
      setManualResult({
        doc_id: response.doc_id,
        took_ms: response.took_ms,
        title: manualData.title,
      })
      toast.success(`Indexed as Doc ID #${response.doc_id}`)
      if (onDocumentAdded) onDocumentAdded()
    } catch (err) {
      console.error('[UploadTab] Manual submit failed:', err)
      setManualError(err.message || 'Submission failed.')
      toast.error('Submission failed')
    } finally {
      setManualLoading(false)
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Sub-mode selector */}
      <div className="flex items-center justify-center">
        <div className="glass-panel p-1 rounded-xl flex items-center gap-1 border border-white/10">
          <button
            type="button"
            onClick={() => setMode('batch')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              mode === 'batch'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Batch Upload (.json, .jsonl, .txt, .pdf)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              mode === 'manual'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>Manual Paper Entry</span>
          </button>
        </div>
      </div>

      {mode === 'batch' ? (
        <div className="space-y-6">
          {/* Format Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="glass-card p-3.5 rounded-xl border border-white/10">
              <span className="font-mono text-sky-400 font-bold block mb-1">.pdf / .txt</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Single or multi-page research documents. Plain text uses Line 1 for Title and remaining for Abstract.
              </p>
            </div>
            <div className="glass-card p-3.5 rounded-xl border border-white/10">
              <span className="font-mono text-indigo-400 font-bold block mb-1">.jsonl</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Standard arXiv dataset format with one complete JSON record per line.
              </p>
            </div>
            <div className="glass-card p-3.5 rounded-xl border border-white/10">
              <span className="font-mono text-purple-400 font-bold block mb-1">.json</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Standard JSON array containing title, abstract, authors, and category fields.
              </p>
            </div>
          </div>

          {!batchResult ? (
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-white/10 space-y-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.jsonl,.txt,.pdf"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    validateFile(e.target.files[0])
                  }
                }}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    validateFile(e.dataTransfer.files[0])
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-sky-400 bg-sky-500/10'
                    : selectedFile
                    ? 'border-emerald-400/60 bg-emerald-500/10'
                    : 'border-white/20 hover:border-indigo-400/60 bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-sky-400 flex items-center justify-center mx-auto mb-3 border border-indigo-500/30">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-white">
                  Drop your research files here or click to browse
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supports .json, .jsonl, .txt, and .pdf files (up to 50 MB)
                </p>
              </div>

              {/* Selected File Card */}
              {selectedFile && (
                <div className="glass-card p-4 rounded-xl border border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/20 text-sky-300 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {selectedFile.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatFileSize(selectedFile.size)} &bull; Ready to index
                      </div>
                    </div>
                  </div>

                  {!isUploading && (
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="p-1 text-slate-400 hover:text-white rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Upload Progress */}
              {isUploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>{uploadPhase}</span>
                    <span className="font-mono font-bold text-sky-400">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 transition-all duration-300 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {batchError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{batchError}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  variant="indigo"
                  size="md"
                  disabled={!selectedFile || isUploading}
                  isLoading={isUploading}
                  onClick={handleBatchUpload}
                  startIcon={<UploadCloud className="w-4 h-4" />}
                >
                  Upload &amp; Index Into Delta
                </Button>
              </div>
            </div>
          ) : (
            /* Batch Success View */
            <div className="glass-panel p-8 text-center rounded-2xl border border-emerald-500/30 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">
                {batchResult.count} Document{batchResult.count > 1 ? 's' : ''} Successfully Indexed!
              </h3>
              <p className="text-xs text-slate-300">
                Processed in <span className="font-mono font-bold text-sky-400">{batchResult.took_ms} ms</span> into active delta memory.
              </p>

              {batchResult.added && batchResult.added.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 max-w-md mx-auto text-left space-y-2">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Assigned Document IDs:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                    {batchResult.added.map((id) => (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded bg-indigo-500/20 text-sky-300 border border-indigo-500/30 font-mono text-[11px]"
                      >
                        #{id}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedFile(null)
                    setBatchResult(null)
                  }}
                  startIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  className="bg-white/5 border-white/20 text-slate-200 hover:bg-white/10"
                >
                  Upload Another File
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Manual Single Paper Entry Form */
        <form
          onSubmit={handleManualSubmit}
          className="glass-panel p-6 sm:p-8 rounded-2xl border border-white/10 space-y-4"
        >
          {manualError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{manualError}</span>
            </div>
          )}

          {manualResult ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white">Paper Indexed as Doc #{manualResult.doc_id}</h4>
              <p className="text-xs text-slate-300">"{manualResult.title}"</p>
              <div className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setManualResult(null)}
                  className="bg-white/5 border-white/20 text-slate-200 hover:bg-white/10"
                >
                  Add Another Paper
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Paper Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={manualData.title}
                  onChange={(e) => setManualData({ ...manualData, title: e.target.value })}
                  placeholder="e.g. Cache-Conscious Skip Lists for Main Memory Databases"
                  required
                  className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Abstract Content <span className="text-rose-400">*</span>
                </label>
                <textarea
                  value={manualData.abstract}
                  onChange={(e) => setManualData({ ...manualData, abstract: e.target.value })}
                  placeholder="Write or paste the paper abstract..."
                  rows={4}
                  required
                  className="w-full rounded-xl bg-slate-900/80 border border-white/15 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Categories (e.g. cs.DS cs.AI)
                  </label>
                  <input
                    type="text"
                    value={manualData.categories}
                    onChange={(e) => setManualData({ ...manualData, categories: e.target.value })}
                    className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Authors
                  </label>
                  <input
                    type="text"
                    value={manualData.authors}
                    onChange={(e) => setManualData({ ...manualData, authors: e.target.value })}
                    placeholder="e.g. Alice Smith, Bob Johnson"
                    className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  type="submit"
                  variant="indigo"
                  size="md"
                  isLoading={manualLoading}
                  startIcon={<FilePlus className="w-4 h-4" />}
                >
                  Submit &amp; Index Paper
                </Button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Delta store footer info */}
      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-sky-400" />
          <span>Non-blocking Delta Index: new papers become immediately searchable without rebuild downtime.</span>
        </div>
      </div>
    </div>
  )
}
