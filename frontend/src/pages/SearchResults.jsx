import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, FilePlus2, RefreshCw, Sparkles } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { PageFrame } from '../components/layout/PageFrame'
import { Pagination } from '../components/search/Pagination'
import { SearchResultCard } from '../components/search/SearchResultCard'
import { searchPapers } from '../services/searchService'

const PAGE_SIZE = 10

export function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const sort = searchParams.get('sort') || 'relevance'

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(query.trim()))
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const runSearch = useCallback(() => {
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    const clean = query.trim()
    if (!clean) {
      return
    }
    let cancelled = false
    Promise.resolve()
      .then(() => {
        if (!cancelled) {
          setLoading(true)
          setError('')
        }
        return searchPapers({
          query: clean,
          page,
          pageSize: PAGE_SIZE,
          sort,
        })
      })
      .then((res) => {
        if (!cancelled) {
          setData(res)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Search request failed.')
          setData(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [query, page, sort, reloadKey])

  const handleNewSearch = (nextQuery) => {
    setSearchParams({ q: nextQuery, page: '1', sort })
  }

  const handlePageChange = (nextPage) => {
    setSearchParams({ q: query, page: String(nextPage), sort })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSortChange = (nextSort) => {
    setSearchParams({ q: query, page: '1', sort: nextSort })
  }

  const extraSemanticTerms = useMemo(() => {
    if (!data?.expanded_terms?.length) return []
    const qTokens = new Set((query.toLowerCase().match(/[a-z0-9]+/g) || []))
    return data.expanded_terms.filter((term) => !qTokens.has(term.toLowerCase()))
  }, [data, query])

  return (
    <PageFrame>
      <Header initialQuery={query} onSearch={handleNewSearch} />

      <main className="flex-1 px-4 sm:px-8 py-6 max-w-4xl w-full">
        {!query.trim() ? (
          <div className="py-16 text-center space-y-3">
            <p className="font-serif text-lg text-ink-700">
              Enter a search query above to retrieve matching papers.
            </p>
            <Link
              to="/"
              className="inline-block font-mono text-xs uppercase tracking-wider text-burgundy-700 underline"
            >
              Return to Home
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-5 py-2" aria-busy="true" aria-label="Loading search results">
            <div className="h-4 w-56 bg-parchment-300/60 animate-pulse" />
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="py-4 border-b border-parchment-300/70 space-y-2.5">
                <div className="h-5 w-3/4 bg-parchment-300/70 animate-pulse" />
                <div className="h-3 w-48 bg-parchment-300/50 animate-pulse" />
                <div className="h-12 w-full bg-parchment-300/40 animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="my-6 p-5 bg-parchment-50 border border-burgundy-700/60 text-ink-900 space-y-3">
            <div className="flex items-start gap-2.5 text-burgundy-700">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-base font-bold">Unable to Complete Search</h2>
                <p className="text-sm text-ink-700 mt-1 font-serif">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={runSearch}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy-700 hover:bg-burgundy-800 text-parchment-50 font-mono text-xs uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : data ? (
          <>
            <div className="pb-3 border-b border-parchment-300 flex flex-wrap items-center justify-between gap-3">
              <p className="font-serif italic text-xs sm:text-sm text-ink-700">
                About{' '}
                <span className="not-italic font-mono font-semibold text-ink-900">
                  {data.total.toLocaleString()}
                </span>{' '}
                {data.total === 1 ? 'paper' : 'papers'} ({data.took_ms} ms)
              </p>

              <div className="flex items-center gap-2 font-mono text-xs">
                <label htmlFor="sort-select" className="text-ink-500 uppercase">
                  Sort:
                </label>
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-parchment-50 border border-parchment-400 px-2.5 py-1 text-ink-900 focus:outline-none focus:border-burgundy-700 cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>
            </div>

            {extraSemanticTerms.length > 0 && (
              <div className="mt-3 px-3 py-2 bg-parchment-50/80 border border-parchment-300 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-mono text-burgundy-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Semantic terms:</span>
                </span>
                {extraSemanticTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleNewSearch(term)}
                    className="px-2 py-0.5 bg-parchment-200/70 hover:bg-parchment-200 border border-parchment-300 font-serif italic text-link-blue cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {data.results.length === 0 ? (
              <div className="py-12 px-4 my-4 bg-parchment-50/70 border border-parchment-300 text-center space-y-3">
                <h2 className="font-display text-lg text-ink-900">
                  No matching papers found
                </h2>
                <p className="font-serif text-sm text-ink-700 max-w-md mx-auto">
                  No indexed papers contained all terms in{' '}
                  <span className="font-semibold">&ldquo;{query}&rdquo;</span>. Try fewer
                  keywords or add new documents to the index.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/upload"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy-700 hover:bg-burgundy-800 text-parchment-50 font-mono text-xs uppercase tracking-wider"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>Add Documents</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                {data.results.map((paper) => (
                  <SearchResultCard key={paper.doc_id} paper={paper} query={query} />
                ))}
              </div>
            )}

            <Pagination
              page={data.page}
              total={data.total}
              pageSize={data.page_size}
              onPageChange={handlePageChange}
            />
          </>
        ) : null}
      </main>
    </PageFrame>
  )
}
