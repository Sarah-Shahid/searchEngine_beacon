import React from 'react'

export function Pagination({ page, total, pageSize, onPageChange }) {
  const totalPages = Math.ceil(total / pageSize)
  if (totalPages <= 1) return null

  const maxVisible = 7
  let start = Math.max(1, page - Math.floor(maxVisible / 2))
  const end = Math.min(totalPages, start + maxVisible - 1)
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  const pages = []
  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }

  return (
    <nav
      aria-label="Search results pagination"
      className="pt-6 mt-4 border-t border-parchment-300 flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 border border-parchment-400 bg-parchment-50 text-ink-700 hover:border-burgundy-700 hover:text-burgundy-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        Prev
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="px-2.5 py-1.5 border border-parchment-300 bg-parchment-50 text-ink-700 hover:border-burgundy-700 cursor-pointer"
          >
            1
          </button>
          {start > 2 && <span className="px-1 text-ink-500">...</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`px-3 py-1.5 border transition-colors cursor-pointer ${
            p === page
              ? 'border-burgundy-700 bg-burgundy-700 text-parchment-50 font-semibold'
              : 'border-parchment-300 bg-parchment-50 text-ink-700 hover:border-burgundy-700 hover:text-burgundy-700'
          }`}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-1 text-ink-500">...</span>}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="px-2.5 py-1.5 border border-parchment-300 bg-parchment-50 text-ink-700 hover:border-burgundy-700 cursor-pointer"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 border border-parchment-400 bg-parchment-50 text-ink-700 hover:border-burgundy-700 hover:text-burgundy-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        Next
      </button>
    </nav>
  )
}
