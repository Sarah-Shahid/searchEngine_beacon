import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, FilePlus2 } from 'lucide-react'
import { BeaconStamp } from '../components/common/BeaconStamp'
import { PageFrame } from '../components/layout/PageFrame'
import { SearchBar } from '../components/search/SearchBar'
import { fetchCorpusStats } from '../services/searchService'

export function Home() {
  const [stats, setStats] = useState(null)
  const [offlineError, setOfflineError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCorpusStats()
      .then((data) => {
        if (!cancelled) {
          setStats(data)
          setOfflineError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOfflineError(err.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PageFrame>
      <div className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-14 sm:py-20">
        <BeaconStamp className="hidden sm:block absolute top-6 right-8 opacity-90" />

        <div className="w-full max-w-2xl mx-auto text-center">
          <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-burgundy-700 drop-shadow-[0_2px_0_rgba(107,29,36,0.12)]">
            BEACON
          </h1>

          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="h-px w-10 sm:w-16 bg-parchment-400" />
            <p className="font-serif italic text-sm sm:text-base text-ink-700">
              Scholarly Research Search
            </p>
            <span className="h-px w-10 sm:w-16 bg-parchment-400" />
          </div>

          <div className="mt-9">
            <SearchBar
              variant="hero"
              extraActions={
                <Link
                  to="/upload"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-parchment-50 hover:bg-parchment-200/70 text-ink-900 font-mono text-xs tracking-[0.16em] uppercase border border-parchment-400 hover:border-burgundy-700 hover:text-burgundy-700 transition-all"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>Add Documents</span>
                </Link>
              }
            />
          </div>

          <div className="mt-8 min-h-6 flex items-center justify-center">
            {stats && (
              <p className="font-mono text-xs text-ink-500">
                {stats.total_papers.toLocaleString()} papers indexed &bull;{' '}
                {stats.vocab_size.toLocaleString()} terms
                {stats.delta_papers > 0 && (
                  <> &bull; {stats.delta_papers.toLocaleString()} dynamically added</>
                )}
              </p>
            )}
            {offlineError && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-100/80 border border-amber-400/70 text-xs text-amber-950 font-mono">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{offlineError}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageFrame>
  )
}
