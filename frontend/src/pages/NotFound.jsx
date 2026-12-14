import React from 'react'
import { Link } from 'react-router-dom'
import { PageFrame } from '../components/layout/PageFrame'
import { Header } from '../components/layout/Header'

export function NotFound() {
  return (
    <PageFrame>
      <Header showSearch={false} />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-burgundy-700">404</h1>
        <p className="font-serif text-base text-ink-700">
          The requested page does not exist.
        </p>
        <Link
          to="/"
          className="px-5 py-2 bg-burgundy-700 text-parchment-50 font-mono text-xs uppercase tracking-wider"
        >
          Back to Search
        </Link>
      </main>
    </PageFrame>
  )
}
