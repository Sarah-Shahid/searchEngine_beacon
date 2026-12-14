import axios from 'axios'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.detail ||
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? `Cannot reach BEACON backend at ${API_BASE_URL}. Make sure 'python -m api.server' is running.`
        : error.message || 'An unexpected server error occurred.')

    const normalized = new Error(message)
    normalized.status = error.response?.status
    normalized.isNetworkError = !error.response
    return Promise.reject(normalized)
  }
)

export default apiClient
