import React, { useState, useRef } from 'react'
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FolderOpen,
} from 'lucide-react'
import { useToast } from '../common/Toast'
import { uploadDocumentsFile } from '../../services/uploadService'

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
      setError(`Invalid file format "${ext}". Supported formats: .json, .jsonl, .txt, .pdf`)
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File exceeds the 50 MB maximum upload limit.')
      return
    }

    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError(null)
    setUploadProgress(15)

    try {
      const res = await uploadDocumentsFile(selectedFile, (percent) => {
        setUploadProgress(percent)
      })

      setUploadProgress(100)
      setResult(res)
      toast.success(`Successfully indexed ${res.count} document${res.count > 1 ? 's' : ''}!`)
      if (onDocumentAdded) onDocumentAdded()
    } catch (err) {
      console.error('[UploadTab] Upload failed:', err)
      setError(err.message || 'File upload failed. Please try again.')
      toast.error('Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-4 text-left">
      {!result ? (
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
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
            aria-label="Upload document file"
          />

          {/* Drag & Drop Area */}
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
                ? 'border-blue-500 bg-blue-50/50 scale-[0.99]'
                : selectedFile
                ? 'border-blue-400 bg-blue-50/20'
                : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-slate-50'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-2xs">
              <UploadCloud className="w-6 h-6" />
            </div>

            <p className="text-sm font-semibold text-slate-800">
              Drag &amp; drop document files here
            </p>
            <p className="text-xs text-slate-500 mt-1">
              or <span className="text-blue-600 font-semibold underline underline-offset-2">browse from your computer</span>
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] text-slate-600">
              <span>Formats: <strong>.json, .jsonl, .txt, .pdf</strong></span>
              <span>&bull;</span>
              <span>Max: <strong>50 MB</strong></span>
            </div>
          </div>

          {/* Selected File Card */}
          {selectedFile && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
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
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedFile(null)
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-full transition-colors"
                  title="Remove file"
                  aria-label="Remove selected file"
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
                <span>Indexing research document...</span>
                <span className="font-mono font-semibold text-blue-600">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Action Button */}
          <div>
            <button
              type="button"
              disabled={!selectedFile || isUploading}
              onClick={handleUpload}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:hover:bg-blue-600 text-white rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed shadow-2xs hover:shadow-xs flex items-center justify-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{isUploading ? 'Indexing Document...' : 'Index Document into BEACON'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Result Confirmation */
        <div className="bg-white p-8 text-center rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-2xs">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            {result.count} Document{result.count > 1 ? 's' : ''} Successfully Indexed
          </h3>
          <p className="text-xs text-slate-600">
            Processed and added to index in <span className="font-mono font-semibold text-slate-900">{result.took_ms} ms</span>.
          </p>

          {result.added && result.added.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 max-w-sm mx-auto text-left space-y-1.5">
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
              className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Index Another Document</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
