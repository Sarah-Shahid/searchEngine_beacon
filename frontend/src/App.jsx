import React, { useState, useEffect, useCallback } from 'react'
import {
  Sparkles,
  Search,
  UploadCloud,
  Layers,
  FileText,
  BookOpen,
  ArrowRight,
  Database,
  Zap,
  Cpu,
  RefreshCw,
  ExternalLink,
} from 'lucide-react'
import Logo from './components/common/Logo'
import Button from './components/common/Button'
import SearchBar from './components/search/SearchBar'
import SearchResultsList from './components/search/SearchResultsList'
import UploadTab from './components/upload/UploadTab'
import ArchitectureTab from './components/common/ArchitectureTab'
import { ToastProvider, useToast } from './components/common/Toast'
import { GithubIcon } from './components/common/Icons'
import { searchPapers } from './services/searchService'

function MainContent() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('search') // 'search' | 'upload' | 'architecture'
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

  const exampleQueries = [
    'data structures',
    'graph neural networks',
    'quantum error correction',
    'inverted index',
    'reinforcement learning',
    'distributed consensus',
  ]

  const topCategories = [
    { code: 'cs.DS', name: 'Data Structures' },
    { code: 'cs.AI', name: 'Artificial Intelligence' },
    { code: 'cs.LG', name: 'Machine Learning' },
    { code: 'cs.IR', name: 'Information Retrieval' },
    { code: 'stat.ML', name: 'Statistical Learning' },
    { code: 'quant-ph', name: 'Quantum Physics' },
  ]

  const performSearch = useCallback(
    async (searchQuery, pageNum = 1, currentSort = sort) => {
      const q = (searchQuery !== undefined ? searchQuery : query).trim()
      if (!q) return

      setIsLoading(true)
      setError(null)
      setHasSearched(true)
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

  const handleExampleClick = (term) => {
    setQuery(term)
    performSearch(term, 1, sort)
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Background Glowing Ambient Orbs */}
      <div className="cosmic-nebula-1" />
      <div className="cosmic-nebula-2" />
      <div className="cosmic-nebula-3" />

      {/* Header */}
      <header className="relative z-20 border-b border-white/10 glass-panel sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Logo size="md" showBadge={true} linkTo="/" />

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>55,000 arXiv Papers</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              href="https://github.com/Sarah-Shahid/searchEngine_beacon"
              startIcon={<GithubIcon className="w-4 h-4" />}
              className="bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
            >
              GitHub
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center">
        {/* Title & Tagline Banner */}
        <div className="text-center space-y-3 mb-8 max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            BEACON <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400">Search Engine</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            High-performance inverted-index retrieval across 55,000 peer-reviewed and preprint publications.
          </p>
        </div>

        {/* Navigation Tabs (Search / Upload / Architecture) */}
        <div className="glass-panel p-1.5 rounded-2xl border border-white/10 flex items-center gap-1.5 mb-8 shadow-xl">
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'search'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 border border-indigo-400/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Search Papers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 border border-indigo-400/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload &amp; Index</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'architecture'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 border border-indigo-400/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>DSA Architecture</span>
          </button>
        </div>

        {/* Tab 1: Search Flow */}
        {activeTab === 'search' && (
          <div className="w-full space-y-8">
            {/* Main Search Bar */}
            <div className="max-w-3xl mx-auto w-full">
              <SearchBar
                initialQuery={query}
                onSearch={(q) => performSearch(q, 1, sort)}
                isLoading={isLoading}
                autoFocus={true}
                placeholder="Search by keyword, topic, author, or category (e.g. data structures)..."
              />

              {/* Quick suggestion pills under search bar */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-sky-400" />
                  <span>Try:</span>
                </span>
                {exampleQueries.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleExampleClick(term)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading Indicator */}
            {isLoading && (
              <div className="p-12 text-center space-y-4 animate-in fade-in">
                <div className="w-14 h-14 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto shadow-lg shadow-indigo-500/20" />
                <p className="text-sm font-medium text-slate-300">
                  Scanning 32-barrel inverted index &amp; trie vocabulary...
                </p>
              </div>
            )}

            {/* Error Message */}
            {error && !isLoading && (
              <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 max-w-xl mx-auto text-center space-y-3">
                <h3 className="font-bold text-rose-300 text-sm">Search Error</h3>
                <p className="text-xs text-slate-400">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => performSearch(query, currentPage, sort)}
                  startIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  className="bg-white/5 border-white/20 text-white"
                >
                  Retry Search
                </Button>
              </div>
            )}

            {/* Search Results Display */}
            {!isLoading && !error && hasSearched && results.length > 0 && (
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

            {/* Empty Results State */}
            {!isLoading && !error && hasSearched && results.length === 0 && (
              <div className="glass-panel p-10 rounded-2xl border border-white/10 text-center max-w-lg mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-sky-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-white">No Matching Papers Found</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  We could not find any research papers matching <strong className="text-white font-mono">"{query}"</strong>.
                  Try searching for broader keywords like <em>"algorithms"</em>, <em>"optimization"</em>, or <em>"neural"</em>.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-1.5">
                  {exampleQueries.slice(0, 4).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleExampleClick(q)}
                      className="text-xs px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Initial Discovery Overview (Before any search is made) */}
            {!hasSearched && !isLoading && (
              <div className="w-full space-y-8 pt-4">
                <div className="text-center">
                  <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
                    Explore By Academic Discipline
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {topCategories.map((cat) => (
                    <div
                      key={cat.code}
                      onClick={() => handleExampleClick(cat.code)}
                      className="glass-card p-4 rounded-xl cursor-pointer border border-white/10 hover:border-indigo-400/50 flex flex-col justify-between"
                    >
                      <div className="font-mono text-xs font-bold text-sky-300">
                        {cat.code}
                      </div>
                      <div className="text-xs font-semibold text-white mt-1">
                        {cat.name}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                        <span>Query papers</span> &rarr;
                      </span>
                    </div>
                  ))}
                </div>

                {/* Algorithmic Features Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                  <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center font-bold text-xs">
                      <Database className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold text-white">32-Barrel Inverted Index</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Partitioned posting lists with sub-millisecond seek lookups across flash storage without RAM saturation.
                    </p>
                  </div>

                  <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs">
                      <Zap className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold text-white">Trie Prefix Autocomplete</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Instant lexical suggestions in &lt;100 ms as you type, driven by sorted alphabetical lexicon tokens.
                    </p>
                  </div>

                  <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-xs">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold text-white">Non-blocking Ingestion</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      New papers append to the document store and in-memory delta index, keeping concurrent queries responsive.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Upload Flow */}
        {activeTab === 'upload' && (
          <UploadTab onDocumentAdded={() => performSearch(query || 'data structures')} />
        )}

        {/* Tab 3: Architecture Flow */}
        {activeTab === 'architecture' && <ArchitectureTab />}
      </main>

      {/* Footer */}
      <footer className="relative z-20 border-t border-white/10 glass-panel py-8 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-white">BEACON</span>
            <span>&bull;</span>
            <span>CS 250 Data Structures &amp; Algorithms &bull; NUST SEECS</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Person C: Product &amp; UI</span>
            <span>&bull;</span>
            <a
              href="https://github.com/Sarah-Shahid/searchEngine_beacon"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              GitHub Source <ExternalLink className="w-3 h-3" />
            </a>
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
