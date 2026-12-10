import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const SESSION_KEY = 'hireflow-demo-session'
const ACCOUNTS_KEY = 'hireflow-demo-accounts'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

function saveUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}')
  } catch {
    return {}
  }
}

function makeUser(email, profile = {}) {
  const normalizedEmail = email.trim().toLowerCase()
  const fallbackName = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
  return {
    id: `demo-${normalizedEmail}`,
    email: normalizedEmail,
    user_metadata: {
      full_name: profile.fullName || fallbackName || 'HireFlow Member',
      role: profile.role || 'job_seeker',
    },
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUser(readStoredUser())
    setLoading(false)
  }, [])

  const value = useMemo(() => ({
    user,
    session: user ? { user } : null,
    loading,
    role: ['job_seeker', 'recruiter'].includes(user?.user_metadata?.role) ? user.user_metadata.role : null,
    fullName: user?.user_metadata?.full_name || '',
    signUp: async ({ fullName, email, role }) => {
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
    signIn: async ({ email }) => {
      const normalizedEmail = email.trim().toLowerCase()
      const nextUser = saveUser(makeUser(normalizedEmail, readAccounts()[normalizedEmail]))
      setUser(nextUser)
      return { data: { user: nextUser, session: { user: nextUser } }, error: null }
    },
    signOut: async () => {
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
