import React from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock } from 'lucide-react'
import Button from '../components/common/Button'

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>

      <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center max-w-xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
          <Clock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Search Results Interface</h2>
        <p className="text-sm text-slate-600">
          Query: <strong className="font-mono text-indigo-700">"{q}"</strong>
        </p>
        <p className="text-xs text-slate-500">
          Full search results presentation, pagination, and backend API integration will be implemented in Stage 2.
        </p>
        <Button to="/" variant="secondary" size="sm">
          Return to Home
        </Button>
      </div>
    </div>
  )
}
