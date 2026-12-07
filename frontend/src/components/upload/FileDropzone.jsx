import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  UploadCloud,
  FileText,
  FileCode,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Info,
  RefreshCw,
  Hash,
} from 'lucide-react'
import Button from '../common/Button'
import Card from '../common/Card'
import { useToast } from '../common/Toast'
import { uploadDocumentsFile } from '../../services/uploadService'

export default function FileDropzone() {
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

  const validateAndSetFile = (file) => {
    setError(null)
    setResult(null)
    setUploadProgress(0)

    if (!file) return

    const validExts = ['.json', '.jsonl', '.txt']
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!validExts.includes(ext)) {
      setError(`Invalid file format "${ext}". Please select a .json, .jsonl, or .txt file.`)
      return
    }

    if (file.size > 25 * 1024 * 1024) {
      setError('File size exceeds the 25 MB safety limit for batch uploads.')
      return
    }

    setSelectedFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError(null)
    setUploadProgress(10)

    try {
      const response = await uploadDocumentsFile(selectedFile, (progress) => {
        setUploadProgress(progress)
      })

      setResult(response)
      toast.success(`Successfully indexed ${response.count} document${response.count > 1 ? 's' : ''}!`)
    } catch (err) {
      console.error('[FileDropzone] Upload failed:', err)
      setError(err.message || 'File upload failed. Ensure the server endpoint is available.')
      toast.error(err.message || 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setUploadProgress(0)
    setError(null)
    setResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="space-y-6">
      {/* File Format Instructions Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[10px]">.txt</span>
            <span>Plain Text</span>
          </div>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            <strong>Line 1:</strong> Paper title.<br />
            <strong>Line 2+:</strong> Paper abstract content.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px]">.jsonl</span>
            <span>JSON Lines</span>
          </div>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            One JSON record per line with <code className="font-mono text-indigo-600">title</code>, <code className="font-mono text-indigo-600">abstract</code>, and metadata.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px]">.json</span>
            <span>JSON Array</span>
          </div>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            Standard JSON array or single object matching the arXiv schema.
          </p>
        </div>
      </div>

      {/* Upload Drag & Drop Area */}
      {!result ? (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.jsonl,.txt"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                validateAndSetFile(e.target.files[0])
              }
            }}
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-indigo-600 bg-indigo-50/50 scale-[0.99]'
                : selectedFile
                ? 'border-emerald-300 bg-emerald-50/30'
                : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-800">
                Click to browse or drag &amp; drop document files
              </p>
              <p className="text-xs text-slate-500">
                Supports .json, .jsonl, and .txt files (up to 25 MB)
              </p>
            </div>
          </div>

          {/* Selected File Card */}
          {selectedFile && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {selectedFile.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {formatFileSize(selectedFile.size)} &bull; Ready to index
                  </div>
                </div>
              </div>

              {!isUploading && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
                  title="Remove selected file"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Uploading and tokenizing papers...</span>
                <span className="font-mono font-bold">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload Button */}
          <div className="flex justify-end pt-2">
            <Button
              variant="primary"
              size="md"
              disabled={!selectedFile || isUploading}
              isLoading={isUploading}
              onClick={handleUpload}
              startIcon={<UploadCloud className="w-4 h-4" />}
            >
              Upload and Ingest
            </Button>
          </div>
        </div>
      ) : (
        /* Success Result Display */
        <Card className="p-8 text-center bg-white border-emerald-200 shadow-sm space-y-5 animate-in fade-in-50">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Batch Ingestion Successful
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {result.count} Paper{result.count > 1 ? 's' : ''} Added to Inverted Index
            </h3>
            <p className="text-xs text-slate-600">
              Indexed in <strong className="font-mono text-slate-800">{result.took_ms} ms</strong> into delta storage.
            </p>
          </div>

          {/* Returned Document IDs List */}
          {result.added && result.added.length > 0 && (
            <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>Assigned Document IDs ({result.added.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pt-1">
                {result.added.map((id) => (
                  <Link
                    key={id}
                    to={`/documents/${id}`}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-700 font-semibold hover:border-indigo-300 transition-colors"
                  >
                    #{id}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              to="/"
              variant="primary"
              size="sm"
              endIcon={<ArrowRight className="w-4 h-4" />}
            >
              Search Newly Added Papers
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              startIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Upload Another File
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
