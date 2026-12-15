import { apiConfig } from '../config/api'

const TOKEN_KEY = 'hireflow-api-token'

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ''
}

export function setAuthToken(token, remember = true) {
  clearAuthToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, timeoutMs = apiConfig.timeoutMs } = {}) {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)
  const token = getAuthToken()
  try {
    const response = await fetch(`${apiConfig.baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    const contentType = response.headers.get('content-type') || ''
    const payload = contentType.includes('application/json') ? await response.json() : null
    if (!response.ok) throw new Error(payload?.error || `Request failed (${response.status}).`)
    return payload
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The backend request timed out. Please try again.')
    if (error instanceof TypeError) throw new Error('Could not reach the backend. Check that the API server is running.')
    throw error
  } finally {
    window.clearTimeout(timeout)
  }
}
