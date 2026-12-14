import apiClient from './api'

export async function fetchRecentDocuments(limit = 25) {
  const response = await apiClient.get('/api/documents', {
    params: { limit },
  })
  return response.data
}

export async function addDocumentManual(payload) {
  const title = (payload?.title || '').trim()
  const abstract = (payload?.abstract || '').trim()
  if (!title && !abstract) {
    throw new Error('Please enter a title or abstract content.')
  }

  const response = await apiClient.post('/api/documents', {
    title,
    abstract,
    authors: (payload?.authors || '').trim(),
    categories: (payload?.categories || '').trim(),
    update_date: (payload?.update_date || '').trim(),
    id: (payload?.id || '').trim() || undefined,
    url: (payload?.url || '').trim() || undefined,
  })
  return response.data
}

export async function uploadDocumentsFile(file, onProgress) {
  if (!file) {
    throw new Error('Please choose a .json, .jsonl, or .txt file to upload.')
  }

  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  if (!['.json', '.jsonl', '.txt'].includes(ext)) {
    throw new Error(
      `Unsupported file type "${ext || 'unknown'}". Please upload a .json, .jsonl, or .txt file.`
    )
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post('/api/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total))
      }
    },
  })
  return response.data
}
