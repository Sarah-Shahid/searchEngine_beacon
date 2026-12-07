import { MOCK_PAPERS } from './mockData'

/**
 * Mock Search Adapter for BEACON Search Engine
 * Adheres strictly to the team API contract:
 * GET /api/search?q={query}&page=1&page_size=10
 */
export async function mockSearch({ query = '', page = 1, pageSize = 10, sort = 'relevance' }) {
  const startTime = performance.now()

  // Simulate network latency (25ms - 80ms)
  await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 55) + 25))

  const cleanQuery = (query || '').trim().toLowerCase()
  const queryTokens = cleanQuery.match(/[a-z0-9]+/g) || []

  // Semantic query term expansion simulation (e.g. GloVe mock)
  const expandedTermsMap = {
    data: ['structures', 'dataset', 'database'],
    structures: ['algorithms', 'trie', 'index'],
    graph: ['network', 'node', 'edges', 'relational'],
    quantum: ['qubit', 'entanglement', 'error'],
    index: ['inverted', 'lexicon', 'postings', 'barrels'],
    learning: ['neural', 'model', 'training', 'supervised'],
    consensus: ['distributed', 'byzantine', 'fault-tolerant'],
  }

  const expandedTerms = Array.from(
    new Set([
      ...queryTokens,
      ...queryTokens.flatMap((t) => expandedTermsMap[t] || []),
    ])
  ).slice(0, 5)

  // Rank and filter papers
  let scoredPapers = MOCK_PAPERS.map((paper) => {
    let score = 0
    const titleLower = paper.title.toLowerCase()
    const abstractLower = paper.abstract.toLowerCase()
    const catLower = paper.categories.toLowerCase()
    const authorsLower = paper.authors.toLowerCase()

    if (queryTokens.length === 0) {
      // Return base catalog
      score = 5.0
    } else {
      queryTokens.forEach((token) => {
        // Title match has highest weight (3.5x boost)
        if (titleLower.includes(token)) score += 3.5
        // Abstract match
        if (abstractLower.includes(token)) score += 1.5
        // Category match bonus
        if (catLower.includes(token)) score += 2.0
        // Author match bonus
        if (authorsLower.includes(token)) score += 2.0
      })

      // Bonus for expanded terms (0.4x weight)
      expandedTerms.forEach((term) => {
        if (!queryTokens.includes(term)) {
          if (titleLower.includes(term)) score += 0.4
          if (abstractLower.includes(term)) score += 0.2
        }
      })

      // Freshness bonus (newer update_date gives small boost)
      const year = parseInt(paper.update_date.substring(0, 4), 10) || 2011
      score += (year - 2010) * 0.15
    }

    // Generate snippet
    let snippet = paper.abstract
    if (queryTokens.length > 0) {
      const firstToken = queryTokens[0]
      const idx = abstractLower.indexOf(firstToken)
      if (idx !== -1) {
        const start = Math.max(0, idx - 40)
        const end = Math.min(paper.abstract.length, idx + 140)
        snippet = (start > 0 ? '...' : '') + paper.abstract.substring(start, end) + (end < paper.abstract.length ? '...' : '')
      } else {
        snippet = paper.abstract.substring(0, 160) + (paper.abstract.length > 160 ? '...' : '')
      }
    } else {
      snippet = paper.abstract.substring(0, 160) + '...'
    }

    return {
      doc_id: paper.doc_id,
      id: paper.id,
      title: paper.title,
      snippet,
      categories: paper.categories,
      authors: paper.authors,
      update_date: paper.update_date,
      score: parseFloat(score.toFixed(1)),
    }
  })

  // Filter out zero-score items when a query is provided
  if (queryTokens.length > 0) {
    scoredPapers = scoredPapers.filter((p) => p.score > 0)
  }

  // Sorting
  if (sort === 'newest') {
    scoredPapers.sort((a, b) => new Date(b.update_date) - new Date(a.update_date))
  } else if (sort === 'oldest') {
    scoredPapers.sort((a, b) => new Date(a.update_date) - new Date(b.update_date))
  } else if (sort === 'score' || sort === 'relevance') {
    scoredPapers.sort((a, b) => b.score - a.score)
  }

  const total = scoredPapers.length
  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const size = Math.max(1, parseInt(pageSize, 10) || 10)
  const offset = (pageNum - 1) * size
  const paginatedResults = scoredPapers.slice(offset, offset + size)

  const tookMs = Math.round(performance.now() - startTime)

  return {
    query: cleanQuery,
    total,
    page: pageNum,
    page_size: size,
    took_ms: tookMs,
    expanded_terms: expandedTerms,
    results: paginatedResults,
  }
}
