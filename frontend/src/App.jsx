import React, { useState, useEffect, useCallback } from 'react'
import { Search, UploadCloud, ExternalLink, RefreshCw } from 'lucide-react'
import { GithubIcon } from './components/common/Icons'
import Logo from './components/common/Logo'
import SearchBar from './components/search/SearchBar'
import SearchResultsList from './components/search/SearchResultsList'
import UploadTab from './components/upload/UploadTab'
import { ToastProvider, useToast } from './components/common/Toast'
import { searchPapers, fetchCorpusStats } from './services/searchService'

function MainContent() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('search') // 'search' | 'upload'
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [totalResults, setTotalResults] = useState(0)
  const [tookMs, setTookMs] = useState(0)
  const [expandedTerms, setExpandedTerms] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState('relevance')
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [error, setError] = useState(null)
  const [corpusStats, setCorpusStats] = useState({
    total_papers: 55000,
    status: 'Indexed & Ready',
  })

  useEffect(() => {
    fetchCorpusStats()
      .then((data) => {
        if (data && data.total_papers) {
          setCorpusStats(data)
        }
      })
      .catch((e) => {
        console.warn('[Corpus Stats] Using local fallback stats', e)
      })
  }, [])

  const performSearch = useCallback(
    async (searchQuery, pageNum = 1, currentSort = sort) => {
      const q = (searchQuery !== undefined ? searchQuery : query).trim()
      if (!q) return

      setIsLoading(true)
      setError(null)
      setHasSearched(true)
      setActiveTab('search')
      setQuery(q)
      setCurrentPage(pageNum)

      try {
        const data = await searchPapers({
          query: q,
          page: pageNum,
          pageSize: 10,
          sort: currentSort,
        })
        setResults(data.results || [])
        setTotalResults(data.total || 0)
        setTookMs(data.took_ms || 28)
        setExpandedTerms(data.expanded_terms || [])
      } catch (err) {
        console.error('[Search Error]', err)
        setError(err.message || 'Failed to search documents')
        setResults([])
      } finally {
        setIsLoading(false)
      }
    },
    [query, sort]
  )

  const handlePageChange = (page) => {
    setCurrentPage(page)
    performSearch(query, page, sort)
  }

  const handleSortChange = (newSort) => {
    setSort(newSort)
    performSearch(query, 1, newSort)
  }

  const handleResetHome = () => {
    setHasSearched(false)
    setQuery('')
    setResults([])
    setActiveTab('search')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Unified Professional Header */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <Logo size="sm" onClick={handleResetHome} />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-500 border border-slate-200/80">
              NUST SEECS
            </span>
          </div>

          {/* Active Search Top Bar (when viewing results) */}
          {hasSearched && (
            <div className="flex-1 max-w-2xl mx-2 sm:mx-4">
              <SearchBar
                initialQuery={query}
                onSearch={(q) => performSearch(q, 1, sort)}
                isLoading={isLoading}
                autoFocus={false}
              />
            </div>
          )}

          {/* Navigation Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {hasSearched && (
              <button
                type="button"
                onClick={() => {
                  setHasSearched(false)
                  setActiveTab('upload')
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
                <span>Upload</span>
              </button>
            )}

            <a
              href="https://github.com/Sarah-Shahid/searchEngine_beacon"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-xs font-medium text-slate-700 hover:text-slate-900 transition-all shadow-2xs group"
              title="View Source on GitHub"
            >
              <GithubIcon className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-900 transition-colors" />
              <span className="font-semibold">GitHub</span>
              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 flex flex-col items-center justify-center">
        {/* VIEW 1: Premium Center Homepage (before searching) */}
        {!hasSearched && (
          <div className="w-full max-w-2xl mx-auto py-10 sm:py-16 flex flex-col items-center text-center space-y-6">
            {/* Academic Course Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200/90 text-[11px] font-semibold text-slate-600 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>NUST SEECS &bull; CS 250 Data Structures and Algorithms</span>
            </div>

            {/* Redesigned BEACON Logo & Subtitle */}
            <div className="py-1">
              <Logo
                size="lg"
                subtitle="Advanced Research Paper Search Engine"
                onClick={handleResetHome}
              />
            </div>

            {/* ONLY ONE Mode Selector - Segmented Control */}
            <div
              role="tablist"
              aria-label="Search or Upload Mode"
              className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/90 shadow-2xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'search'}
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'search'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'upload'}
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload Document</span>
              </button>
            </div>

            {/* Dynamic View: Search vs Upload Document */}
            {activeTab === 'search' ? (
              <div className="w-full space-y-3">
                {/* Single Search Bar with ONE search button inside */}
                <SearchBar
                  initialQuery={query}
                  onSearch={(q) => performSearch(q, 1, sort)}
                  isLoading={isLoading}
                  autoFocus={true}
                />

                {/* Minimal keyboard navigation hint - NO duplicate buttons */}
                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 select-none pt-1">
                  <span>
                    Press{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] text-slate-600 font-semibold">
                      Enter ↵
                    </kbd>{' '}
                    to search
                  </span>
                  <span>&bull;</span>
                  <span>Trie Prefix Autocomplete Enabled</span>
                </div>
              </div>
            ) : (
              /* Upload Mode - Replaces the search interface */
              <div className="w-full pt-1">
                <UploadTab
                  onDocumentAdded={() => {
                    setActiveTab('search')
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Search Results View */}
        {hasSearched && (
          <div className="w-full space-y-6 py-6">
            {/* Loading Spinner */}
            {isLoading && (
              <div className="py-20 text-center space-y-2.5">
                <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-medium">Querying inverted index...</p>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="p-4 rounded-xl bg-white border border-rose-200 max-w-md mx-auto text-center space-y-2 shadow-2xs">
                <p className="text-xs text-rose-700">{error}</p>
                <button
                  type="button"
                  onClick={() => performSearch(query, currentPage, sort)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            )}

            {/* Search Results List */}
            {!isLoading && !error && results.length > 0 && (
              <SearchResultsList
                results={results}
                query={query}
                totalResults={totalResults}
                tookMs={tookMs}
                expandedTerms={expandedTerms}
                currentPage={currentPage}
                pageSize={10}
                onPageChange={handlePageChange}
                sort={sort}
                onSortChange={handleSortChange}
              />
            )}

            {/* Empty State */}
            {!isLoading && !error && results.length === 0 && (
              <div className="py-20 text-center space-y-3 max-w-md mx-auto">
                <p className="text-base text-slate-900 font-bold">
                  No research papers found for "{query}"
                </p>
                <p className="text-xs text-slate-500">
                  Try searching for general terms like <em>data structures</em>, <em>neural networks</em>, or <em>algorithms</em>.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Redesigned Academic Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 sm:py-5 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-bold text-slate-800">BEACON</span>
            <span className="text-slate-300">&bull;</span>
            <span>CS 250 Data Structures and Algorithms</span>
            <span className="text-slate-300">&bull;</span>
            <span className="font-semibold text-slate-700">NUST SEECS</span>
          </div>

          <div className="flex items-center gap-2 text-slate-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Index status: active" />
            <span>
              arXiv Research Corpus ({corpusStats.total_papers ? corpusStats.total_papers.toLocaleString() : '55,000'} Papers)
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <MainContent />
    </ToastProvider>
  )
}
