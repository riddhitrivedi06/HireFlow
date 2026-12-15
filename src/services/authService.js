import { apiRequest, clearAuthToken, setAuthToken } from './apiClient'

export async function signUpWithApi(profile) {
  const result = await apiRequest('/auth/signup', { method: 'POST', body: profile })
  setAuthToken(result.token, true)
  return result
}

export async function signInWithApi(credentials) {
  const result = await apiRequest('/auth/login', { method: 'POST', body: credentials })
  setAuthToken(result.token, credentials.remember !== false)
  return result
}

export async function signInWithGoogleApi({ credential, role }) {
  const result = await apiRequest('/auth/google', {
    method: 'POST',
    body: { credential, ...(role ? { role } : {}) },
  })
  setAuthToken(result.token, true)
  return result
}

export async function restoreApiSession() {
  return apiRequest('/auth/me')
}

export async function signOutFromApi() {
  try { await apiRequest('/auth/logout', { method: 'POST' }) }
  finally { clearAuthToken() }
}
