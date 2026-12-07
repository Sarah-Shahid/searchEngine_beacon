import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { AlertCircle, RefreshCw, Filter, ArrowLeft, BookOpen, Layers } from 'lucide-react'
import SearchBar from '../components/search/SearchBar'
import SearchResultCard from '../components/search/SearchResultCard'
import SearchStats from '../components/search/SearchStats'
import Pagination from '../components/search/Pagination'
import EmptyState from '../components/search/EmptyState'
import { SearchResultSkeleton } from '../components/common/Skeleton'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Badge, { getCategoryBadgeVariant } from '../components/common/Badge'
import { searchPapers } from '../services/searchService'

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const q = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('page') || '1', 10)
  const pageSize = parseInt(searchParams.get('page_size') || '10', 10)
  const sort = searchParams.get('sort') || 'relevance'

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchData, setSearchData] = useState({
    query: '',
    total: 0,
    page: 1,
    page_size: 10,
    took_ms: 0,
    expanded_terms: [],
    results: [],
  })

  const fetchResults = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await searchPapers({
        query: q,
        page,
        pageSize,
        sort,
      })
      setSearchData(data)
    } catch (err) {
      console.error('[SearchResults] Error fetching papers:', err)
      setError(err.message || 'Failed to execute search query')
    } finally {
      setLoading(false)
    }
  }, [q, page, pageSize, sort])

  useEffect(() => {
    fetchResults()
  }, [fetchResults])

  // Handlers for updating URL query params
  const handleSearch = (newQuery) => {
    const params = new URLSearchParams()
    if (newQuery) params.set('q', newQuery)
    params.set('page', '1')
    if (pageSize !== 10) params.set('page_size', String(pageSize))
    if (sort !== 'relevance') params.set('sort', sort)
    setSearchParams(params)
  }

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
  }

  const handlePageSizeChange = (newPageSize) => {
    const params = new URLSearchParams(searchParams)
    params.set('page_size', String(newPageSize))
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleSortChange = (newSort) => {
    const params = new URLSearchParams(searchParams)
    params.set('sort', newSort)
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleCategoryFilter = (cat) => {
    const newQ = q ? `${q} ${cat}` : cat
    handleSearch(newQ)
  }

  const disciplines = [
    { code: 'cs.DS', name: 'Data Structures' },
    { code: 'cs.AI', name: 'Artificial Intelligence' },
    { code: 'cs.LG', name: 'Machine Learning' },
    { code: 'cs.IR', name: 'Information Retrieval' },
    { code: 'cs.CR', name: 'Cryptography & Security' },
    { code: 'stat.ML', name: 'Statistical Learning' },
    { code: 'quant-ph', name: 'Quantum Physics' },
  ]

  return (
    <div className="flex-1 bg-slate-50">
      {/* Top Search Bar Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="Return to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <div className="flex-1 max-w-3xl">
              <SearchBar
                initialQuery={q}
                onSearch={handleSearch}
                size="md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-1 space-y-6">
            <Card variant="default" className="p-4 border-slate-200">
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5 text-indigo-600" />
                <span>Filter Disciplines</span>
              </div>
              <div className="space-y-1.5">
                {disciplines.map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => handleCategoryFilter(d.code)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors text-left"
                  >
                    <span>{d.name}</span>
                    <Badge variant={getCategoryBadgeVariant(d.code)} size="xs">
                      {d.code}
                    </Badge>
                  </button>
                ))}
              </div>
            </Card>

            <Card variant="default" className="p-4 border-slate-200 text-xs text-slate-500 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>FastAPI Inverted Index</span>
              </div>
              <p className="leading-relaxed">
                Queries are processed against 32 hashed inverted barrels with sub-millisecond seek lookups.
              </p>
            </Card>
          </aside>

          {/* Right Column: Search Results List & Pagination */}
          <main className="lg:col-span-3 space-y-5">
            {/* Stats Header */}
            {!loading && !error && (
              <SearchStats
                query={q}
                total={searchData.total}
                tookMs={searchData.took_ms}
                expandedTerms={searchData.expanded_terms}
                sort={sort}
                onSortChange={handleSortChange}
              />
            )}

            {/* Error Message */}
            {error && (
              <div className="p-6 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-900 space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>Search Query Error</span>
                </div>
                <p className="text-xs text-rose-700 leading-relaxed">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchResults}
                  startIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  className="bg-white"
                >
                  Retry Search
                </Button>
              </div>
            )}

            {/* Loading Skeleton State */}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((n) => (
                  <SearchResultSkeleton key={n} />
                ))}
              </div>
            )}

            {/* Results List */}
            {!loading && !error && searchData.results.length > 0 && (
              <div className="space-y-4">
                {searchData.results.map((paper) => (
                  <SearchResultCard
                    key={paper.doc_id}
                    paper={paper}
                    query={q}
                    expandedTerms={searchData.expanded_terms}
                  />
                ))}

                {/* Pagination Controls */}
                <Pagination
                  currentPage={searchData.page}
                  totalItems={searchData.total}
                  pageSize={searchData.page_size}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && searchData.results.length === 0 && (
              <EmptyState
                query={q}
                onReset={() => handleSearch('')}
                onSuggestionClick={(s) => handleSearch(s)}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
