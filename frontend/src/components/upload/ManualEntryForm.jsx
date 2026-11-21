import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, CheckCircle2, ArrowRight, Sparkles, RefreshCw, AlertCircle } from 'lucide-react'
import Button from '../common/Button'
import Input from '../common/Input'
import Card from '../common/Card'
import { useToast } from '../common/Toast'
import { addDocumentManual } from '../../services/uploadService'

export default function ManualEntryForm() {
  const toast = useToast()

  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    categories: 'cs.DS',
    authors: '',
    update_date: new Date().toISOString().split('T')[0],
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [successResult, setSuccessResult] = useState(null)

  const quickCategories = ['cs.DS', 'cs.AI', 'cs.LG', 'cs.IR', 'stat.ML', 'quant-ph']

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCategorySelect = (cat) => {
    setFormData((prev) => {
      const existing = prev.categories.split(/\s+/).filter(Boolean)
      if (existing.includes(cat)) {
        return prev
      }
      return {
        ...prev,
        categories: existing.length > 0 ? `${prev.categories} ${cat}` : cat,
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!formData.title.trim()) {
      setError('Paper title is required.')
      return
    }
    if (!formData.abstract.trim()) {
      setError('Abstract content is required.')
      return
    }

    setLoading(true)
    try {
      const response = await addDocumentManual(formData)
      setSuccessResult({
        doc_id: response.doc_id,
        took_ms: response.took_ms,
        title: formData.title,
      })
      toast.success(`Document indexed as docID #${response.doc_id}!`)
    } catch (err) {
      console.error('[ManualEntryForm] Submission failed:', err)
      setError(err.message || 'Failed to submit document.')
      toast.error(err.message || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({
      title: '',
      abstract: '',
      categories: 'cs.DS',
      authors: '',
      update_date: new Date().toISOString().split('T')[0],
    })
    setSuccessResult(null)
    setError(null)
  }

  if (successResult) {
    return (
      <Card className="p-8 text-center bg-white border-emerald-200 shadow-sm space-y-5 animate-in fade-in-50">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
            Document Successfully Indexed
          </span>
          <h3 className="text-xl font-extrabold text-slate-900">
            Assigned Document ID: <span className="font-mono text-indigo-700">#{successResult.doc_id}</span>
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto line-clamp-2 italic">
            "{successResult.title}"
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 max-w-md mx-auto text-xs text-slate-500 space-y-1">
          <div className="flex justify-between">
            <span>Indexing execution time:</span>
            <span className="font-mono font-semibold text-slate-800">{successResult.took_ms} ms</span>
          </div>
          <div className="flex justify-between">
            <span>Storage target:</span>
            <span className="font-mono text-indigo-700">docs.jsonl &amp; in-memory delta</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            to={`/documents/${successResult.doc_id}`}
            variant="primary"
            size="sm"
            endIcon={<ArrowRight className="w-4 h-4" />}
          >
            View Document Details
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            startIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Add Another Document
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Paper Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Paper Title <span className="text-rose-500">*</span>
        </label>
        <Input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. Cache-Conscious B-Trees for High-Throughput Main-Memory Storage"
          required
        />
      </div>

      {/* Abstract */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Full Abstract <span className="text-rose-500">*</span>
        </label>
        <textarea
          name="abstract"
          value={formData.abstract}
          onChange={handleChange}
          rows={5}
          required
          placeholder="Paste or write the complete academic abstract here. Keywords and phrases will be tokenized by the shared tokenizer..."
          className="w-full rounded-lg bg-white border border-slate-300 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 hover:border-slate-400 transition-all font-sans"
        />
      </div>

      {/* Categories & Authors (2 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            arXiv Categories (Space-separated)
          </label>
          <Input
            name="categories"
            value={formData.categories}
            onChange={handleChange}
            placeholder="e.g. cs.DS cs.IR"
          />
          {/* Quick Category Buttons */}
          <div className="flex flex-wrap gap-1 mt-2">
            <span className="text-[10px] text-slate-400 self-center">Quick add:</span>
            {quickCategories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCategorySelect(c)}
                className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200 transition-colors font-mono"
              >
                +{c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Authors
          </label>
          <Input
            name="authors"
            value={formData.authors}
            onChange={handleChange}
            placeholder="e.g. Alistair Moffat, Justin Zobel"
          />
        </div>
      </div>

      {/* Update Date */}
      <div className="max-w-xs">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Update Date
        </label>
        <Input
          type="date"
          name="update_date"
          value={formData.update_date}
          onChange={handleChange}
        />
      </div>

      {/* Submit Controls */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
        >
          Reset Form
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={loading}
          startIcon={<PlusCircle className="w-4 h-4" />}
        >
          Index Document
        </Button>
      </div>
    </form>
  )
}
