import apiClient, { API_BASE_URL } from './api'

const ARXIV_ID_RE =
  /^(?:\d{4}\.\d{4,5}(?:v\d+)?|[a-z-]+(?:\.[a-z-]+)?\/\d{7}(?:v\d+)?)$/i

/**
 * Resolve the authoritative external URL for a paper/document so clicking
 * a result redirects straight to the actual original paper/source.
 */
export function resolvePaperUrl(paper) {
  if (!paper) return '#'
  if (paper.url && String(paper.url).trim()) {
    return String(paper.url).trim()
  }
  const extId = String(paper.id || '').trim()
  if (ARXIV_ID_RE.test(extId)) {
    return `https://arxiv.org/abs/${extId}`
  }
  return `${API_BASE_URL}/api/documents/${encodeURIComponent(paper.doc_id)}/source`
}

export function resolvePdfUrl(paper) {
  if (!paper) return ''
  if (paper.pdf_url && String(paper.pdf_url).trim()) {
    return String(paper.pdf_url).trim()
  }
  const extId = String(paper.id || '').trim()
  if (ARXIV_ID_RE.test(extId)) {
    return `https://arxiv.org/pdf/${extId}`
  }
  return ''
}

export async function searchPapers({
  query = '',
  page = 1,
  pageSize = 10,
  sort = 'relevance',
}) {
  const response = await apiClient.get('/api/search', {
    params: {
      q: query,
      page,
      page_size: pageSize,
      sort,
    },
  })
  return response.data
}

export async function fetchAutocomplete(prefix = '', limit = 5) {
  const trimmed = (prefix || '').trim()
  if (!trimmed) {
    return { prefix: '', suggestions: [], took_ms: 0 }
  }
  const response = await apiClient.get('/api/autocomplete', {
    params: { prefix, limit },
  })
  return response.data
}

export async function fetchCorpusStats() {
  const response = await apiClient.get('/api/stats')
  return response.data
}
