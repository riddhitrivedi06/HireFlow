import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { Dashboard, JobsPage, CompaniesPage, CandidatesPage, RecruitersPage, ApplicationsPage, ReportsPage, SettingsPage } from './pages/Pages'
import LandingPage from './pages/LandingPage'
import { LoginPage, SignupPage } from './pages/AuthPages'
import { seedDataEnabled } from './config/api'
import { loadCollections } from './services/dataService'

const pages = { Overview: Dashboard, Jobs: JobsPage, Companies: CompaniesPage, Candidates: CandidatesPage, Recruiters: RecruitersPage, Applications: ApplicationsPage, Reports: ReportsPage, Settings: SettingsPage }
const paths = Object.fromEntries(Object.keys(pages).map(name => [name, `/${name === 'Overview' ? 'dashboard' : name.toLowerCase()}`]))
const pathPages = Object.fromEntries(Object.entries(paths).map(([name, path]) => [path, name]))
function currentPage(path = window.location.pathname) { return pathPages[path] || null }
function NotFound({ navigate }) {
  return <section className="not-found"><span>404</span><h1>We can’t find that page</h1><p>The link may be outdated, or the page may have moved.</p><div><button className="primary-btn" onClick={() => navigate('Overview')}>Go to overview</button><button className="secondary-btn" onClick={() => window.history.length > 1 ? window.history.back() : navigate('Overview')}>Go back</button></div></section>
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [page, setPage] = useState(currentPage())
  const [search, setSearch] = useState('')
  const [menu, setMenu] = useState(false)
  const [toastText, setToastText] = useState('')
  const [apiError, setApiError] = useState('')
  const [apiReady, setApiReady] = useState(false)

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
    if (!seedDataEnabled && currentPage()) loadCollections().then(() => setApiReady(true)).catch(error => setApiError(error.message))
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const toast = message => {
    setToastText(message)
    window.setTimeout(() => setToastText(''), 3000)
  }

  if (pathname === '/') return <LandingPage />
  if (pathname === '/login') return <LoginPage />
  if (pathname === '/signup') return <SignupPage />

  const Page = pages[page]
  return <div className={`app-shell ${seedDataEnabled ? '' : 'backend-mode'}`}>
    <Sidebar page={page} setPage={navigate} open={menu} onClose={() => setMenu(false)} />
    <main className="main-area">
      <Topbar page={page || 'Not found'} search={search} setSearch={setSearch} onMenu={() => setMenu(true)} onCreate={() => navigate('Jobs')} />
      <div className="page-content">
        {apiError && <div className="api-error" role="alert">{apiError}</div>}
        {Page ? <Page search={search} setPage={navigate} toast={toast} /> : <NotFound navigate={navigate} />}
      </div>
      {!seedDataEnabled && !apiError && <div className="mode-note" role="status">{apiReady ? 'Backend mode: live API data' : 'Loading live data from the configured backend…'}</div>}
    </main>
    {toastText && <div className="toast" role="status"><span><Check size={15} /></span>{toastText}<button aria-label="Dismiss notification" onClick={() => setToastText('')}>×</button></div>}
  </div>
}
