import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, UploadCloud } from 'lucide-react'
import Button from '../components/common/Button'

export default function AddDocument() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center mx-auto">
          <UploadCloud className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Add &amp; Ingest Documents</h2>
        <p className="text-sm text-slate-600">
          Manual metadata entry and file upload (.json, .jsonl, .txt) with delta indexing will be implemented in Stage 5.
        </p>
      </div>
    </div>
  )
}
