import apiClient from './api'
import { mockSearch } from './mock/mockSearchAdapter'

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
      '[BEACON API] Backend server unreachable or endpoint failed. Falling back to local mock adapter.',
      error
    )
    return await mockSearch({ query, page, pageSize, sort })
  }
}
