import React, { useState, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import Logo from './components/common/Logo'
import SearchBar from './components/search/SearchBar'
import SearchResultsList from './components/search/SearchResultsList'
import UploadTab from './components/upload/UploadTab'
import { ToastProvider, useToast } from './components/common/Toast'
import { searchPapers } from './services/searchService'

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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans">
      {/* Top Header - ONLY shown when actively viewing search results */}
      {hasSearched ? (
        <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Logo size="sm" onClick={handleResetHome} />

            <div className="flex-1 max-w-2xl mx-2 sm:mx-4">
              <SearchBar
                initialQuery={query}
                onSearch={(q) => performSearch(q, 1, sort)}
                isLoading={isLoading}
                autoFocus={false}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setHasSearched(false)
                  setActiveTab('upload')
                }}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:text-blue-800 transition-colors cursor-pointer shrink-0"
              >
                Upload Document
              </button>
            </div>
          </div>
        </header>
      ) : (
        /* Top right link on Home */
        <header className="w-full max-w-5xl mx-auto px-6 py-4 flex justify-end">
          <a
            href="https://github.com/Sarah-Shahid/searchEngine_beacon"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-400 hover:text-slate-700 transition-colors"
          >
            GitHub
          </a>
        </header>
      )}

      {/* Main Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 flex flex-col items-center justify-center">
        {/* HOME VIEW: Pure, simple search engine home with only icon/title, search / upload doc option */}
        {!hasSearched && (
          <div className="w-full max-w-2xl mx-auto py-12 sm:py-20 flex flex-col items-center text-center space-y-6">
            {/* BEACON Icon & Wordmark */}
            <div className="mb-2">
              <Logo size="lg" onClick={handleResetHome} />
            </div>

            {/* Clean Search / Upload Document Toggle */}
            <div className="inline-flex p-1 bg-slate-200/70 rounded-full text-xs font-medium border border-slate-300/60">
              <button
                type="button"
                onClick={() => setActiveTab('search')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer ${
                  activeTab === 'search'
                    ? 'bg-white text-blue-800 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-white text-blue-800 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upload Document
              </button>
            </div>

            {/* Search Mode */}
            {activeTab === 'search' && (
              <div className="w-full space-y-4">
                <SearchBar
                  initialQuery={query}
                  onSearch={(q) => performSearch(q, 1, sort)}
                  isLoading={isLoading}
                  autoFocus={true}
                />

                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (query.trim()) {
                        performSearch(query, 1, sort)
                      }
                    }}
                    className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Search Papers
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Upload Document
                  </button>
                </div>
              </div>
            )}

            {/* Upload Mode */}
            {activeTab === 'upload' && (
              <div className="w-full pt-2">
                <UploadTab
                  onDocumentAdded={() => {
                    setActiveTab('search')
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* RESULTS VIEW */}
        {hasSearched && (
          <div className="w-full space-y-6 py-6">
            {/* Loading */}
            {isLoading && (
              <div className="py-20 text-center space-y-2">
                <div className="w-8 h-8 border-3 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-500">Searching research papers...</p>
              </div>
            )}

            {/* Error Message */}
            {error && !isLoading && (
              <div className="p-4 rounded-xl bg-white border border-rose-200 max-w-md mx-auto text-center space-y-2">
                <p className="text-xs text-rose-700">{error}</p>
                <button
                  type="button"
                  onClick={() => performSearch(query, currentPage, sort)}
                  className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 font-medium inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Retry
                </button>
              </div>
            )}

            {/* Search Results */}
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
                <p className="text-sm text-slate-800 font-semibold">
                  No papers found for "{query}"
                </p>
                <p className="text-xs text-slate-500">
                  Try broader search terms like <em>data structures</em> or <em>algorithms</em>.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Clean Minimal Academic Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            BEACON &bull; CS 250 Data Structures and Algorithms &bull; NUST SEECS
          </div>
          <div>
            arXiv Research Corpus (55,000 Papers)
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
