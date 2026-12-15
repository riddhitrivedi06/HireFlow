import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { seedDataEnabled } from '../config/api'
import { clearAuthToken, getAuthToken } from '../services/apiClient'
import { restoreApiSession, signInWithApi, signInWithGoogleApi, signOutFromApi, signUpWithApi } from '../services/authService'

const AuthContext = createContext(null)
const SESSION_KEY = 'hireflow-demo-session'
const ACCOUNTS_KEY = 'hireflow-demo-accounts'

function readStoredUser() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') }
  catch { return null }
}

function saveUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

function readAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}') }
  catch { return {} }
}

function makeUser(email, profile = {}) {
  const normalizedEmail = email.trim().toLowerCase()
  const fallbackName = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
  return {
    id: `demo-${normalizedEmail}`,
    email: normalizedEmail,
    user_metadata: { full_name: profile.fullName || fallbackName || 'HireFlow Member', role: profile.role || 'job_seeker' },
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function restoreSession() {
      if (seedDataEnabled) {
        if (active) { setUser(readStoredUser()); setLoading(false) }
        return
      }
      if (!getAuthToken()) { if (active) setLoading(false); return }
      try {
        const result = await restoreApiSession()
        if (active) setUser(result.user)
      } catch {
        clearAuthToken()
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    restoreSession()
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({
    user,
    session: user ? { user } : null,
    loading,
    role: ['job_seeker', 'recruiter'].includes(user?.user_metadata?.role) ? user.user_metadata.role : null,
    fullName: user?.user_metadata?.full_name || '',
    signUp: async ({ fullName, email, password, role }) => {
      if (!seedDataEnabled) {
        try {
          const result = await signUpWithApi({ fullName, email, password, role })
          setUser(result.user)
          return { data: { user: result.user, session: { user: result.user } }, error: null }
        } catch (error) { return { data: null, error } }
      }
      const normalizedEmail = email.trim().toLowerCase()
      const accounts = readAccounts()
      if (accounts[normalizedEmail]) return { data: null, error: new Error('An account already exists for this email. Log in instead.') }
      const profile = { fullName: fullName.trim(), role }
      accounts[normalizedEmail] = profile
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
      const nextUser = saveUser(makeUser(normalizedEmail, profile))
      setUser(nextUser)
      return { data: { user: nextUser, session: { user: nextUser } }, error: null }
    },
    signIn: async ({ email, password, remember }) => {
      if (!seedDataEnabled) {
        try {
          const result = await signInWithApi({ email, password, remember })
          setUser(result.user)
          return { data: { user: result.user, session: { user: result.user } }, error: null }
        } catch (error) { return { data: null, error } }
      }
      const normalizedEmail = email.trim().toLowerCase()
      const nextUser = saveUser(makeUser(normalizedEmail, readAccounts()[normalizedEmail]))
      setUser(nextUser)
      return { data: { user: nextUser, session: { user: nextUser } }, error: null }
    },
    signInWithGoogle: async ({ credential, role }) => {
      if (seedDataEnabled) return { data: null, error: new Error('Google sign-in requires backend mode. Set VITE_ENABLE_SEED_DATA=false and restart the app.') }
      try {
        const result = await signInWithGoogleApi({ credential, role })
        setUser(result.user)
        return { data: { user: result.user, session: { user: result.user } }, error: null }
      } catch (error) { return { data: null, error } }
    },
    signOut: async () => {
      if (!seedDataEnabled) {
        try { await signOutFromApi() }
        catch (error) { clearAuthToken(); setUser(null); return { error } }
      }
      localStorage.removeItem(SESSION_KEY)
      setUser(null)
      return { error: null }
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
