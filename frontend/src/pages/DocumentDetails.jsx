import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'
import Button from '../components/common/Button'

export default function DocumentDetails() {
  const { doc_id } = useParams()

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Search
      </Link>

      <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Document Details View</h2>
        <p className="text-sm text-slate-600">
          Document ID: <strong className="font-mono text-indigo-700">{doc_id}</strong>
        </p>
        <p className="text-xs text-slate-500">
          Full paper reading view, arXiv metadata, and abstract will be implemented in Stage 4.
        </p>
      </div>
    </div>
  )
}
