import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message:
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        'An unexpected server error occurred',
      status: error.response?.status,
      data: error.response?.data,
      isNetworkError: !error.response,
    }
    return Promise.reject(customError)
  }
)

/**
 * Health check helper to verify whether the FastAPI backend is currently active.
 * @returns {Promise<boolean>}
 */
export async function checkApiHealth() {
  try {
    const res = await apiClient.get('/api/search', {
      params: { q: 'test', page: 1, page_size: 1 },
      timeout: 2500,
    })
    return res.status === 200
  } catch (e) {
    return false
  }
}

export default apiClient
