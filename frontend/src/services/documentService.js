import apiClient from './api'
import { MOCK_PAPERS } from './mock/mockData'

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true'

/**
 * Fetches document metadata by integer doc_id or arXiv identifier string.
 * API Contract: GET /api/documents/{doc_id}
 * @param {string|number} docId
 * @returns {Promise<Object>} Paper document metadata
 */
export async function getDocumentById(docId) {
  if (USE_MOCK_API) {
    return getMockDocument(docId)
  }

  try {
    const response = await apiClient.get(`/api/documents/${docId}`)
    return response.data
  } catch (error) {
    console.warn(
      `[BEACON API] Document endpoint /api/documents/${docId} offline. Using mock store.`,
      error
    )
    return getMockDocument(docId)
  }
}

function getMockDocument(docId) {
  const strId = String(docId)
  // Check doc_id first, then id
  const paper = MOCK_PAPERS.find(
    (p) => String(p.doc_id) === strId || p.id === strId
  )

  if (!paper) {
    const error = new Error(`Document with ID "${docId}" was not found in the BEACON index.`)
    error.status = 404
    throw error
  }

  return {
    ...paper,
    versions: paper.versions || [
      {
        version: 'v1',
        created: `${paper.update_date} 00:00:00 GMT`,
      },
    ],
  }
}
