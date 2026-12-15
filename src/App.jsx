import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { Dashboard, JobsPage, CompaniesPage, CandidatesPage, RecruitersPage, ApplicationsPage, ReportsPage, SettingsPage } from './pages/Pages'
import LandingPage from './pages/LandingPage'
import { LoginPage, SignupPage } from './pages/AuthPages'
import { useAuth } from './context/AuthContext'
import { seedDataEnabled } from './config/api'
import { loadCollections } from './services/dataService'

const pages = { Overview: Dashboard, Jobs: JobsPage, Companies: CompaniesPage, Candidates: CandidatesPage, Recruiters: RecruitersPage, Applications: ApplicationsPage, Reports: ReportsPage, Settings: SettingsPage }
const paths = Object.fromEntries(Object.keys(pages).map(name => [name, `/${name === 'Overview' ? 'dashboard' : name.toLowerCase()}`]))
const pathPages = Object.fromEntries(Object.entries(paths).map(([name, path]) => [path, name]))
function currentPage(path = window.location.pathname) { return pathPages[path] || null }
function safeNextPath(value) {
  try {
    const target = new URL(value || '/dashboard', window.location.origin)
    if (target.origin !== window.location.origin || !pathPages[target.pathname]) return '/dashboard'
    return `${target.pathname}${target.search}`
  } catch {
    return '/dashboard'
  }
}
function NotFound({ navigate }) {
  return <section className="not-found"><span>404</span><h1>We can’t find that page</h1><p>The link may be outdated, or the page may have moved.</p><div><button className="primary-btn" onClick={() => navigate('Overview')}>Go to overview</button><button className="secondary-btn" onClick={() => window.history.length > 1 ? window.history.back() : navigate('Overview')}>Go back</button></div></section>
}
function AuthLoading() {
  return <main className="auth-loading" role="status" aria-live="polite"><span className="auth-loading-mark">H</span><b>Restoring your HireFlow session…</b><i /></main>
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [page, setPage] = useState(currentPage())
  const [search, setSearch] = useState(new URLSearchParams(window.location.search).get('search') || '')
  const [menu, setMenu] = useState(false)
  const [toastText, setToastText] = useState('')
  const [apiError, setApiError] = useState('')
  const [apiLoading, setApiLoading] = useState(false)
  const { user, loading: authLoading, role, fullName, signOut } = useAuth()
  const apiLoadAttempted = useRef(false)

  const navigate = name => {
    const target = paths[name]
    if (!target) return
    window.history.pushState({}, '', target)
    setPathname(target)
    setPage(name)
    setSearch('')
  }

  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname)
      setPage(currentPage())
      setSearch('')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (page && !user) {
      const requestedPath = `${pathname}${window.location.search}`
      const loginPath = `/login?next=${encodeURIComponent(requestedPath)}`
      window.history.replaceState({}, '', loginPath)
      setPathname('/login')
      setPage(null)
      return
    }
    if (user && ['/login', '/signup'].includes(pathname)) {
      const requested = new URLSearchParams(window.location.search).get('next')
      const target = safeNextPath(requested)
      const targetUrl = new URL(target, window.location.origin)
      window.history.replaceState({}, '', target)
      setPathname(targetUrl.pathname)
      setPage(pathPages[targetUrl.pathname] || 'Overview')
      setSearch(targetUrl.searchParams.get('search') || '')
    }
  }, [authLoading, user, page, pathname])

  useEffect(() => {
    if (authLoading || !user || !page || seedDataEnabled || apiLoadAttempted.current) return
    apiLoadAttempted.current = true
    setApiLoading(true)
    loadCollections()
      .catch(error => setApiError(error.message || 'Could not load dashboard data from the backend.'))
      .finally(() => setApiLoading(false))
  }, [authLoading, user, page])

  const toast = message => {
    setToastText(message)
    window.setTimeout(() => setToastText(''), 3000)
  }

  const logout = async () => {
    try {
      const { error } = await signOut()
      if (error) throw error
      window.history.replaceState({}, '', '/login')
      setPathname('/login')
      setPage(null)
      setSearch('')
    } catch {
      toast('We could not log you out. Please try again.')
    }
  }

  if (pathname === '/') return <LandingPage />
  if (user && ['/login', '/signup'].includes(pathname)) return <AuthLoading />
  if (authLoading && (page || ['/login', '/signup'].includes(pathname))) return <AuthLoading />
  if (pathname === '/login') return <LoginPage />
  if (pathname === '/signup') return <SignupPage />
  if (page && !user) return <AuthLoading />

  const Page = pages[page]
  return <div className={`app-shell ${seedDataEnabled ? '' : 'backend-mode'}`}>
    <Sidebar page={page} setPage={navigate} open={menu} onClose={() => setMenu(false)} fullName={fullName} />
    <main className="main-area">
      <Topbar page={page || 'Not found'} search={search} setSearch={setSearch} onMenu={() => setMenu(true)} onCreate={() => navigate('Jobs')} onSignOut={logout} user={user} fullName={fullName} role={role} />
      <div className="page-content">
        {apiError && <div className="api-error" role="alert">{apiError}</div>}
        {apiLoading && <div className="api-loading" role="status">Loading records from the HireFlow API…</div>}
        {Page ? <Page search={search} setPage={navigate} toast={toast} /> : <NotFound navigate={navigate} />}
      </div>
    </main>
    {toastText && <div className="toast" role="status"><span><Check size={15} /></span>{toastText}<button aria-label="Dismiss notification" onClick={() => setToastText('')}>×</button></div>}
  </div>
}
