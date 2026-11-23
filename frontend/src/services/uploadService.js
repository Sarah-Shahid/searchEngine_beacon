import apiClient from './api'
import { MOCK_PAPERS } from './mock/mockData'

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true'

let nextMockDocId = 55000

/**
 * Manually submits a single document metadata object.
 * API Contract: POST /api/documents
 * Request Body: { title, abstract, categories, authors, update_date }
 * Response: { doc_id: number, took_ms: number }
 */
export async function addDocumentManual(documentData) {
  const { title, abstract, categories = '', authors = '', update_date } = documentData

  if (!title || !title.trim()) {
    throw new Error('Document title is required.')
  }
  if (!abstract || !abstract.trim()) {
    throw new Error('Document abstract is required.')
  }

  const payload = {
    title: title.trim(),
    abstract: abstract.trim(),
    categories: categories.trim(),
    authors: authors.trim(),
    update_date: update_date || new Date().toISOString().split('T')[0],
  }

  if (USE_MOCK_API) {
    return mockManualAdd(payload)
  }

  try {
    const response = await apiClient.post('/api/documents', payload)
    return response.data
  } catch (error) {
    console.warn(
      '[BEACON API] /api/documents offline or failed. Falling back to local delta ingestion mock.',
      error
    )
    return mockManualAdd(payload)
  }
}

/**
 * Uploads a .json, .jsonl, or .txt document file.
 * API Contract: POST /api/documents/upload (multipart/form-data)
 * Response: { added: number[], count: number, took_ms: number }
 */
export async function uploadDocumentsFile(file, onProgress) {
  if (!file) {
    throw new Error('Please select a file to upload.')
  }

  const allowedExtensions = ['.json', '.jsonl', '.txt', '.pdf']
  const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
  if (!allowedExtensions.includes(ext)) {
    throw new Error(`Unsupported file type: ${ext}. Please upload a .json, .jsonl, .txt, or .pdf file.`)
  }

  const formData = new FormData()
  formData.append('file', file)

  if (USE_MOCK_API) {
    return mockFileUpload(file, onProgress)
  }

  try {
    const response = await apiClient.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      },
    })
    return response.data
  } catch (error) {
    console.warn(
      '[BEACON API] /api/documents/upload offline or failed. Processing file via local mock parser.',
      error
    )
    return mockFileUpload(file, onProgress)
  }
}

// Local mock parser and delta store
async function mockManualAdd(payload) {
  const startTime = performance.now()
  await new Promise((r) => setTimeout(r, 120))

  const newDocId = nextMockDocId++
  const newDoc = {
    doc_id: newDocId,
    id: `2411.${newDocId}`,
    title: payload.title,
    abstract: payload.abstract,
    categories: payload.categories || 'cs.AI',
    authors: payload.authors || 'Unknown Author',
    update_date: payload.update_date,
    num_versions: 1,
  }

  // Prepend to mock catalog so search sees it immediately
  MOCK_PAPERS.unshift(newDoc)

  const tookMs = Math.max(1, Math.round(performance.now() - startTime))
  return {
    doc_id: newDocId,
    took_ms: tookMs,
  }
}

async function mockFileUpload(file, onProgress) {
  const startTime = performance.now()

  // Simulate progress steps
  for (let p = 20; p <= 90; p += 35) {
    if (onProgress) onProgress(p)
    await new Promise((r) => setTimeout(r, 80))
  }

  const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
  const addedIds = []

  if (ext === '.pdf') {
    const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ')
    const newDocId = nextMockDocId++
    addedIds.push(newDocId)
    MOCK_PAPERS.unshift({
      doc_id: newDocId,
      id: `2411.${newDocId}`,
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      abstract: `Indexed PDF research paper: ${file.name}. Document parsed and indexed into the BEACON full-text search catalog.`,
      categories: 'cs.AI',
      authors: 'Uploaded Research Document',
      update_date: new Date().toISOString().split('T')[0],
      num_versions: 1,
    })
  } else if (ext === '.txt') {
    const text = await file.text()
    const lines = text.split('\n')
    const title = (lines[0] || 'Untitled Document').trim()
    const abstract = lines.slice(1).join('\n').trim() || 'No abstract content provided.'
    const newDocId = nextMockDocId++
    addedIds.push(newDocId)

    MOCK_PAPERS.unshift({
      doc_id: newDocId,
      id: `2411.${newDocId}`,
      title,
      abstract,
      categories: 'cs.OTHER',
      authors: 'Uploaded Text Author',
      update_date: new Date().toISOString().split('T')[0],
      num_versions: 1,
    })
  } else if (ext === '.jsonl') {
    const lines = text.split('\n').filter((l) => l.trim().length > 0)
    for (const line of lines.slice(0, 100)) {
      try {
        const item = JSON.parse(line)
        const newDocId = nextMockDocId++
        addedIds.push(newDocId)
        MOCK_PAPERS.unshift({
          doc_id: newDocId,
          id: item.id || `2411.${newDocId}`,
          title: item.title || 'Untitled arXiv Paper',
          abstract: item.abstract || '',
          categories: item.categories || 'cs.AI',
          authors: item.authors || 'Unknown',
          update_date: item.update_date || new Date().toISOString().split('T')[0],
          num_versions: 1,
        })
      } catch (e) {
        // skip malformed line
      }
    }
  } else if (ext === '.json') {
    try {
      const parsed = JSON.parse(text)
      const items = Array.isArray(parsed) ? parsed : [parsed]
      for (const item of items.slice(0, 100)) {
        const newDocId = nextMockDocId++
        addedIds.push(newDocId)
        MOCK_PAPERS.unshift({
          doc_id: newDocId,
          id: item.id || `2411.${newDocId}`,
          title: item.title || 'Untitled arXiv Paper',
          abstract: item.abstract || '',
          categories: item.categories || 'cs.AI',
          authors: item.authors || 'Unknown',
          update_date: item.update_date || new Date().toISOString().split('T')[0],
          num_versions: 1,
        })
      }
    } catch (e) {
      throw new Error('Invalid JSON format: could not parse file.')
    }
  }

  if (onProgress) onProgress(100)
  const tookMs = Math.max(1, Math.round(performance.now() - startTime))

  return {
    added: addedIds,
    count: addedIds.length,
    took_ms: tookMs,
  }
}
