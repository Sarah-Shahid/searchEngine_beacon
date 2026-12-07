import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FilePlus,
  UploadCloud,
  Layers,
  Database,
  ArrowLeft,
  ShieldAlert,
  Info,
  Cpu,
  CheckCircle2,
} from 'lucide-react'
import ManualEntryForm from '../components/upload/ManualEntryForm'
import FileDropzone from '../components/upload/FileDropzone'
import Card from '../components/common/Card'

export default function AddDocument() {
  const [activeTab, setActiveTab] = useState('manual') // 'manual' | 'upload'

  return (
    <div className="flex-1 bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Title */}
        <div className="space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors mb-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Search</span>
          </Link>

          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Ingest Research Papers
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Expand the BEACON index with new arXiv preprints via single-document manual entry or bulk file uploads (.json, .jsonl, .txt).
          </p>
        </div>

        {/* DSA Delta Architecture Banner */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white shadow-sm border border-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 border border-indigo-500/30">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">
                Non-Blocking Delta Inverted Index
              </div>
              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                New documents are appended to <code className="text-sky-300">docs.jsonl</code> and indexed in an in-memory delta structure without halting active queries.
              </p>
            </div>
          </div>
          <div className="px-2.5 py-1 rounded-md bg-white/10 text-sky-200 font-mono text-[11px] shrink-0 self-start sm:self-center border border-white/10">
            CS 250 DSA Spec
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-200/70 rounded-xl max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'manual'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>Manual Entry</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'upload'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Batch File Upload</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="transition-all duration-200">
          {activeTab === 'manual' ? (
            <ManualEntryForm />
          ) : (
            <FileDropzone />
          )}
        </div>
      </div>
    </div>
  )
}
