import React from 'react'

/**
 * Highlight matched query tokens inside text snippets without dangerous HTML injection.
 */
export function HighlightedText({ text = '', query = '' }) {
  if (!text) return null

  const tokens = Array.from(
    new Set(
      (query || '')
        .toLowerCase()
        .match(/[a-z0-9]+/g) || []
    )
  ).filter((t) => t.length >= 2)

  if (tokens.length === 0) {
    return <>{text}</>
  }

  const escaped = tokens
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = String(text).split(pattern)

  return (
    <>
      {parts.map((part, idx) =>
        tokens.includes(part.toLowerCase()) ? (
          <mark
            key={idx}
            className="bg-amber-200/70 text-ink-900 font-semibold px-0.5 rounded-xs"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  )
}
