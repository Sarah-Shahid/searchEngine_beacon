import React, { useState, useRef } from 'react'
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Hash,
} from 'lucide-react'
import { useToast } from '../common/Toast'
import { uploadDocumentsFile, addDocumentManual } from '../../services/uploadService'

export default function UploadTab({ onDocumentAdded }) {
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const validateFile = (file) => {
    setError(null)
    setResult(null)
    setUploadProgress(0)

    if (!file) return

    const validExts = ['.json', '.jsonl', '.txt', '.pdf']
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!validExts.includes(ext)) {
      setError(`Invalid format "${ext}". Supports .json, .jsonl, .txt, and .pdf files.`)
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File exceeds 50 MB safety limit.')
      return
    }

    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError(null)
    setUploadProgress(20)

    try {
      setTimeout(() => setUploadProgress(60), 300)
      setTimeout(() => setUploadProgress(85), 600)

      const res = await uploadDocumentsFile(selectedFile)

      setUploadProgress(100)
      setResult(res)
      toast.success(`Indexed ${res.count} document${res.count > 1 ? 's' : ''}!`)
      if (onDocumentAdded) onDocumentAdded()
    } catch (err) {
      console.error('[UploadTab] Upload failed:', err)
      setError(err.message || 'File upload failed.')
      toast.error('Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 text-left">
      {!result ? (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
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
                ? 'border-blue-600 bg-blue-50'
                : selectedFile
                ? 'border-blue-600 bg-blue-50/30'
                : 'border-slate-300 hover:border-slate-400 bg-slate-50'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-800 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              Drag &amp; drop document files or click to browse
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports .pdf, .txt, .json, and .jsonl (up to 50 MB)
            </p>
          </div>

          {/* Selected File Card */}
          {selectedFile && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-blue-800 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {selectedFile.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {formatFileSize(selectedFile.size)}
                  </div>
                </div>
              </div>

              {!isUploading && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Progress Bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Indexing document...</span>
                <span className="font-mono font-semibold">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-800 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!selectedFile || isUploading}
              onClick={handleUpload}
              className="bg-blue-800 hover:bg-blue-900 disabled:opacity-40 text-white rounded-lg px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload &amp; Index</span>
            </button>
          </div>
        </div>
      ) : (
        /* Result Confirmation */
        <div className="bg-white p-8 text-center rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {result.count} Document{result.count > 1 ? 's' : ''} Successfully Added
          </h3>
          <p className="text-xs text-slate-600">
            Processed in <span className="font-mono font-semibold text-slate-900">{result.took_ms} ms</span>.
          </p>

          {result.added && result.added.length > 0 && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 max-w-sm mx-auto text-left space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block">
                Assigned Document IDs:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {result.added.map((id) => (
                  <span
                    key={id}
                    className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800 font-mono text-[11px]"
                  >
                    #{id}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null)
                setResult(null)
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Upload Another Document</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
