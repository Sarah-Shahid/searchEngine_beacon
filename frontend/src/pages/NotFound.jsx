import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import Button from '../components/common/Button'

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mb-6">
        <FileQuestion className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">404 - Page Not Found</h1>
      <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 mb-8">
        The research page, document record, or query you requested could not be located in the BEACON directory.
      </p>
      <Button to="/" variant="primary" startIcon={<ArrowLeft className="w-4 h-4" />}>
        Return to Search
      </Button>
    </div>
  )
}
