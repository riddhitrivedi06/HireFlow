import { apiConfig } from '../config/api'

let accessToken = null
export const setAccessToken = token => { accessToken = token || null }

export class ApiError extends Error {
  constructor(message, { status = 0, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request(path, { method = 'GET', body, headers = {}, timeoutMs = apiConfig.timeoutMs } = {}) {
  if (!apiConfig.baseUrl) throw new ApiError('Backend API is not configured. Set VITE_API_BASE_URL.')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  try {
    const response = await fetch(`${apiConfig.baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
      method, signal: controller.signal,
      headers: { ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...headers },
      body: body == null ? undefined : isForm ? body : JSON.stringify(body),
    })
    if (response.status === 401) {
      accessToken = null
      throw new ApiError('Your session has expired. Please sign in again.', { status: 401 })
    }
    if (!response.ok) throw new ApiError(`Request failed (${response.status}). Please try again.`, { status: response.status })
    if (response.status === 204) return null
    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The request timed out. Please try again.', { cause: error })
    throw new ApiError('Could not reach the backend. Check your connection and API configuration.', { cause: error })
  } finally {
    clearTimeout(timeout)
  }
}
