import React from 'react'
import { Search, Compass, BookOpen, Layers, CheckCircle2 } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-950 flex items-center justify-center text-blue-400 shadow-sm border border-blue-900">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-blue-950">BEACON</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                Search Engine
              </span>
            </div>
          </div>
          <div className="text-xs text-slate-500 font-medium">
            CS 250 &bull; NUST SEECS
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Stage 0 Configured &amp; Verified
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            BEACON <span className="text-indigo-600">Advanced Search</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Scalable academic retrieval engine designed for indexing and querying 55,000+ arXiv research publications.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-left">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-3">
                <Search className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Indexed Search</h3>
              <p className="text-xs text-slate-500 mt-1">Multi-barrel inverted index retrieval with TF-IDF ranking.</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center mb-3">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Trie Autocomplete</h3>
              <p className="text-xs text-slate-500 mt-1">Sub-100ms lexical prefix search across lexicon tokens.</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center mb-3">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Document Delta Store</h3>
              <p className="text-xs text-slate-500 mt-1">Dynamic batch ingestion and upload without blocking search.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          BEACON &bull; Advanced Search Engine &bull; Person C (Product) &bull; NUST SEECS
        </div>
      </footer>
    </div>
  )
}

export default App
