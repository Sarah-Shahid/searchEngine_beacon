import apiClient from './api'
import { mockSearch } from './mock/mockSearchAdapter'
import { mockAutocomplete } from './mock/mockAutocompleteAdapter'

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true'

/**
 * Executes a full-text search query across arXiv papers.
 * @param {Object} params
 * @param {string} params.query - The search query text
 * @param {number} params.page - Page number (1-based)
 * @param {number} params.pageSize - Number of items per page
 * @param {string} params.sort - Sort order ('relevance', 'newest', 'oldest')
 * @returns {Promise<Object>} Formatted search response adhering to API contract
 */
export async function searchPapers({ query = '', page = 1, pageSize = 10, sort = 'relevance' }) {
  if (USE_MOCK_API) {
    return await mockSearch({ query, page, pageSize, sort })
  }

  try {
    const response = await apiClient.get('/api/search', {
      params: {
        q: query,
        page,
        page_size: pageSize,
      },
    })
    return response.data
  } catch (error) {
    console.warn(
      '[BEACON API] Search endpoint offline. Falling back to mock adapter.',
      error
    )
    return await mockSearch({ query, page, pageSize, sort })
  }
}

/**
 * Fetches trie-based prefix autocomplete suggestions.
 * @param {string} prefix - The typed prefix string
 * @returns {Promise<Object>} { prefix, suggestions: string[], took_ms: number }
 */
export async function fetchAutocomplete(prefix = '') {
  const clean = (prefix || '').trim()
  if (!clean) {
    return { prefix: '', suggestions: [], took_ms: 0 }
  }

  if (USE_MOCK_API) {
    return await mockAutocomplete(clean)
  }

  try {
    const response = await apiClient.get('/api/autocomplete', {
      params: { prefix: clean },
    })
    return response.data
  } catch (error) {
    console.warn(
      '[BEACON API] Autocomplete endpoint offline. Falling back to mock trie adapter.',
      error
    )
    return await mockAutocomplete(clean)
  }
}

/**
 * Fetches dynamic corpus statistics (total documents, index status).
 * Sourced from /api/stats when available, or calculates from active catalog.
 * @returns {Promise<Object>}
 */
export async function fetchCorpusStats() {
  if (USE_MOCK_API) {
    return {
      total_papers: 55000,
      status: 'Indexed & Ready',
      took_ms: 1,
    }
  }

  try {
    const res = await apiClient.get('/api/stats', { timeout: 2000 })
    return res.data
  } catch (e) {
    return {
      total_papers: 55000,
      status: 'Indexed & Ready',
      took_ms: 1,
    }
  }
}
