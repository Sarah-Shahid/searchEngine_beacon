import React from 'react'

/**
 * Escapes special regex characters in a query token.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Highlights matching terms in text without executing raw HTML dangerously.
 * @param {Object} props
 * @param {string} props.text - The plain text to highlight
 * @param {string} props.query - Query string
 * @param {Array<string>} [props.expandedTerms] - Optional array of expanded semantic terms
 * @returns {React.ReactNode}
 */
export function HighlightText({ text = '', query = '', expandedTerms = [] }) {
  if (!text) return null

  // Extract query tokens
  const queryTokens = (query || '')
    .toLowerCase()
    .match(/[a-z0-9]+/g) || []

  const allTokens = Array.from(new Set([...queryTokens, ...(expandedTerms || [])]))
    .map((t) => t.trim())
    .filter((t) => t.length > 1)

  if (allTokens.length === 0) {
    return <>{text}</>
  }

  // Build regex matching any token
  const pattern = new RegExp(`(${allTokens.map(escapeRegex).join('|')})`, 'gi')
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, i) => {
        const isMatch = allTokens.some((t) => t.toLowerCase() === part.toLowerCase())
        if (isMatch) {
          const isPrimary = queryTokens.some((t) => t.toLowerCase() === part.toLowerCase())
          return (
            <mark
              key={i}
              className={`rounded px-0.5 font-medium transition-colors ${
                isPrimary
                  ? 'bg-amber-100 text-amber-950 border-b border-amber-300'
                  : 'bg-indigo-50 text-indigo-900 border-b border-indigo-200'
              }`}
            >
              {part}
            </mark>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}

export default HighlightText
