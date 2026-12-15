import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, CalendarCheck2, CheckCircle2, Compass, FileCheck2, LineChart, MapPin, Menu, Search, SearchCheck, Send, SlidersHorizontal, Sparkles, UserRoundPlus, X } from 'lucide-react'
import Logo from '../components/Logo'
import { applications, candidates, companies, jobs } from '../data/mockData'
import { seedDataEnabled } from '../config/api'

const features = [
  { icon: Compass, title: 'Discover jobs', text: 'Explore opportunities by role, location, and the kind of work you want to do.' },
  { icon: FileCheck2, title: 'Apply with ease', text: 'Keep your job search moving with a clear, straightforward application flow.' },
  { icon: LineChart, title: 'Track applications', text: 'See where each application stands and keep your next steps in view.' },
  { icon: Building2, title: 'Meet great teams', text: 'Find companies and opportunities that fit your goals and experience.' },
]

const steps = [
  { icon: UserRoundPlus, title: 'Build your profile', preview: 'Create a profile that reflects your goals.', detail: 'Create your HireFlow account and add the experience, skills, and role preferences you want employers to notice.' },
  { icon: SearchCheck, title: 'Discover jobs', preview: 'Explore roles that fit what you want next.', detail: 'Search by job title, skill, or company. Use the existing job filters to narrow opportunities by category and location.' },
  { icon: FileCheck2, title: 'Apply', preview: 'Take the next step with confidence.', detail: 'Review a role’s details, decide whether it fits, and keep your application activity organized in one place.' },
  { icon: LineChart, title: 'Track your progress', preview: 'Keep your next steps in view.', detail: 'Follow your applications through the hiring process and stay clear on where each opportunity stands.' },
]
const companyBrands = [
  { name: 'Google', mark: 'G', className: 'google' },
  { name: 'Microsoft', mark: 'windows', className: 'microsoft' },
  { name: 'Amazon', mark: 'a', className: 'amazon' },
  { name: 'TCS', mark: 'TCS', className: 'tcs' },
  { name: 'Apple', mark: 'A', className: 'apple' },
  { name: 'Meta', mark: '∞', className: 'meta' },
]
const workspaceStats = [
  ['1,000+', 'Applicants', BriefcaseBusiness],
  ['100+', 'Companies', Building2],
  ['500+', 'Candidate profiles', UserRoundPlus],
  ['2,000+', 'Applications', FileCheck2],
]
const applicationStages = ['Applied', 'Shortlisted', 'Interview', 'Selected']
const journey = [
  { icon: UserRoundPlus, title: 'Create your profile', text: 'Introduce your experience and the kind of work you want to do.' },
  { icon: SlidersHorizontal, title: 'Set your preferences', text: 'Focus your search around roles, locations, and work styles that suit you.' },
  { icon: SearchCheck, title: 'Discover best-fit jobs', text: 'Explore opportunities that line up with your goals and skills.' },
  { icon: FileCheck2, title: 'Apply with confidence', text: 'Keep the details you need close as you take the next step.' },
  { icon: LineChart, title: 'Track your progress', text: 'See your applications and follow-ups in one clear view.' },
  { icon: CalendarCheck2, title: 'Prepare for what’s next', text: 'Keep interviews and next steps in focus as your search moves forward.' },
]

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [jobQuery, setJobQuery] = useState('')
  const [searchError, setSearchError] = useState('')
  const [selectedStep, setSelectedStep] = useState(0)
  const [flowStep, setFlowStep] = useState(0)
  const [flowAnimating, setFlowAnimating] = useState(false)
  const [flowInView, setFlowInView] = useState(false)
  const [statsInView, setStatsInView] = useState(false)
  const [activeStat, setActiveStat] = useState(0)
  const [statusIndex, setStatusIndex] = useState(0)
  const [revealedFeatures, setRevealedFeatures] = useState(1)
  const [featureLeaving, setFeatureLeaving] = useState(false)
  const lastFeatureAdvance = useRef(0)
  const featureAdvanceTimer = useRef(null)
  const revealNextFeature = () => {
    if (featureLeaving) return
    setFeatureLeaving(true)
    featureAdvanceTimer.current = window.setTimeout(() => {
      setRevealedFeatures(count => (count % features.length) + 1)
      setFeatureLeaving(false)
    }, 220)
  }
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => () => window.clearTimeout(featureAdvanceTimer.current), [])

  useEffect(() => {
    const items = [...document.querySelectorAll('[data-reveal]')]
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(item => item.classList.add('is-visible'))
      setFlowInView(true)
      return undefined
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        if (entry.target.matches('.marketing-how')) setFlowInView(true)
        if (entry.target.matches('.marketing-stats')) setStatsInView(true)
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!statsInView) return undefined
    const timer = window.setInterval(() => setActiveStat(index => (index + 1) % 4), 1100)
    return () => window.clearInterval(timer)
  }, [statsInView])

  useEffect(() => {
    if (!flowInView || flowStep >= steps.length - 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const begin = window.setTimeout(() => setFlowAnimating(true), 900)
    const arrive = window.setTimeout(() => {
      setFlowAnimating(false)
      setFlowStep(step => step + 1)
    }, 2350)
    return () => { window.clearTimeout(begin); window.clearTimeout(arrive) }
  }, [flowInView, flowStep])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setStatusIndex(index => (index + 1) % applicationStages.length), 2200)
    return () => window.clearInterval(timer)
  }, [])
  function searchJobs(event) {
    event.preventDefault()
    const query = jobQuery.trim()
    if (!query) { setSearchError('Enter a job title, skill, or company to search.'); return }
    const returnToJobs = `/jobs?search=${encodeURIComponent(query)}`
    window.location.assign(`/login?next=${encodeURIComponent(returnToJobs)}`)
  }
  return <div className="marketing-site">
    <header className="marketing-nav">
      <a className="marketing-logo" href="/" aria-label="HireFlow home"><Logo /></a>
      <nav className={menuOpen ? 'mobile-open' : ''} aria-label="Main navigation">
        <a href="/" onClick={closeMenu}>Home</a><a href="#job-search" onClick={closeMenu}>Job search</a><a href="#features" onClick={closeMenu}>Features</a><a href="#how-it-works" onClick={closeMenu}>How it works</a>
      </nav>
      <div className="marketing-nav-actions"><a className="marketing-login" href="/login">Log in</a><a className="marketing-button small" href="/signup">Get started <ArrowRight size={15}/></a><button className="nav-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen?<X size={19}/>:<Menu size={19}/>}</button></div>
    </header>

    <main>
      <section className="marketing-hero">
        <div className="hero-copy">
          <span className="marketing-kicker"><Sparkles size={14}/> A clearer path to your next role</span>
          <h1 className="hero-heading"><span className="hero-heading-main"><span className="hero-title-line">Find your next role.</span><span className="hero-title-line">Build your career.</span></span><span className="hero-heading-support"><span className="hero-support-line">Connecting talent with opportunities,</span><span className="hero-support-line">one smart step at a time.</span></span></h1>
          <p className="hero-description">Search jobs, apply with confidence, and keep your next steps organized with HireFlow.</p>
          <form className="hero-job-search" onSubmit={searchJobs} role="search">
            <Search size={19}/><input aria-label="Search jobs by title, skill, or company" value={jobQuery} onChange={e=>{setJobQuery(e.target.value);setSearchError('')}} placeholder="Search jobs, skills, or companies"/>
            <button type="submit">Search jobs <ArrowRight size={16}/></button>
          </form>
          {searchError&&<p className="hero-search-error" role="alert">{searchError}</p>}
          <div className="hero-actions"><a className="marketing-button" href="/signup">Get started <ArrowRight size={17}/></a><a className="marketing-button secondary" href="/login">Log in</a></div>
        </div>
        <div className="hero-visual" aria-label="Illustration of a job search dashboard">
          <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
          <div className="visual-window"><div className="visual-window-top"><span/><span/><span/><b>HireFlow · Recommended for you</b></div>
            <article className="visual-job-card"><div className="visual-job-heading"><span className="visual-company-icon violet"><BriefcaseBusiness size={19}/></span><span className="visual-match"><i/> Recommended</span></div><h3>Software Developer</h3><div className="visual-job-meta"><span><MapPin size={13}/> Mumbai</span><span>Full-time</span></div><a href="/signup" className="visual-apply">Explore this role <ArrowRight size={14}/></a></article>
            <div className="visual-status" aria-label={`Application status: ${applicationStages[statusIndex]}`}><div className="visual-status-heading"><span>Application progress</span><b key={statusIndex}>{applicationStages[statusIndex]}</b></div><div className="visual-status-track" style={{'--status-progress':statusIndex/(applicationStages.length-1),'--status-position':`${(statusIndex/(applicationStages.length-1))*100}%`}}><i className="visual-status-fill"/><i className="visual-status-dot"/></div><div className="visual-status-stages">{applicationStages.map((stage,index)=><span className={index<=statusIndex?'complete':''} key={stage}>{stage}</span>)}</div></div>
          </div>
          <div className="hero-notice notice-match"><span><Sparkles size={15}/></span><div><b>New job match</b><small>Software Developer · Mumbai</small></div></div>
          <div className="hero-notice notice-profile"><span><CheckCircle2 size={15}/></span><div><b>Profile complete</b><small>Ready to stand out</small></div></div>
          <div className="hero-notice notice-application"><span><Send size={15}/></span><div><b>Application sent</b><small>Your next step is underway</small></div></div>
          <div className="hero-notice notice-interview"><span><CalendarCheck2 size={15}/></span><div><b>Interview scheduled</b><small>A new opportunity awaits</small></div></div>
        </div>
      </section>

      <section className="journey-section" id="job-search" data-reveal><div className="marketing-section-heading"><span className="marketing-kicker">Your job search, step by step</span><h2>A clearer path from discovery to your next move.</h2><p>Keep the important parts of your search connected, from profile setup through interviews.</p></div>
        <div className="journey-grid">
          <svg className="journey-route" viewBox="0 0 1000 900" preserveAspectRatio="none" aria-hidden="true"><path d="M260 75 C420 75 580 225 740 225 C580 225 420 375 260 375 C420 375 580 525 740 525 C580 525 420 675 260 675 C420 675 580 825 740 825"/></svg>
          {journey.map(({icon:Icon,title,text},index)=><article className="journey-card" key={title} style={{'--reveal-order':index}}><span className={`journey-icon journey-tone-${index%4}`}><Icon size={30}/></span><span className="journey-number">{String(index+1).padStart(2,'0')}</span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="marketing-features" id="features" data-reveal onWheel={event => {
          if (event.deltaY <= 0 && event.deltaX <= 0) return
          const now = Date.now()
          if (now - lastFeatureAdvance.current < 500) return
          lastFeatureAdvance.current = now
          revealNextFeature()
        }}><div className="marketing-section-heading"><span className="marketing-kicker">A job search that works for you</span><h2>Make every next step feel simpler.</h2><p>Everything you need to move from discovery to application, in one thoughtful place.</p></div>
        <div className={`feature-grid feature-grid-single ${revealedFeatures === 1 ? 'show-first' : ''}`}>
          <svg className="feature-route" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="feature-arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs><path d="M160 50H340 M410 50H590 M660 50H840" markerEnd="url(#feature-arrow)"/></svg>
          <div className="feature-orbit" aria-hidden="true"><span className="feature-orbit-mark orbit-mark-one"><SearchCheck size={22}/></span><span className="feature-orbit-mark orbit-mark-two"><BriefcaseBusiness size={21}/></span><span className="feature-orbit-mark orbit-mark-three"><CheckCircle2 size={22}/></span><span className="feature-orbit-mark orbit-mark-four"><Building2 size={22}/></span><i className="orbit-spark orbit-spark-one"/><i className="orbit-spark orbit-spark-two"/><i className="orbit-spark orbit-spark-three"/></div>
          {features.map(({icon:Icon,title,text},i)=><article className={`feature-card ${i === revealedFeatures - 1 ? `feature-revealed${featureLeaving ? ' feature-exiting' : ''}` : 'feature-locked'}`} data-reveal key={title} style={{'--reveal-order':i}} aria-hidden={i !== revealedFeatures - 1} role="button" tabIndex={i === revealedFeatures - 1 ? 0 : -1} onClick={() => i === revealedFeatures - 1 && revealNextFeature()} onKeyDown={event => {if (i === revealedFeatures - 1 && (event.key === 'Enter' || event.key === ' ')) {event.preventDefault(); revealNextFeature()}}}><span className={`feature-icon feature-tone-${i}`}><Icon size={27}/></span><span className="feature-step">STEP {String(i+1).padStart(2,'0')}</span><h3>{title}</h3><p>{text}</p><a href="/signup" aria-label={`Get started: ${title}`}><ArrowRight size={16}/></a></article>)}
          <div className="feature-progress" aria-label={`Step ${revealedFeatures} of ${features.length}`}>
            <span className="feature-progress-count">{String(revealedFeatures).padStart(2,'0')} <i>/</i> {String(features.length).padStart(2,'0')}</span>
            <div className="feature-progress-track" aria-hidden="true"><span style={{width:`${revealedFeatures / features.length * 100}%`}}/></div>
            <button type="button" className="feature-next" onClick={revealNextFeature} disabled={featureLeaving}>{revealedFeatures === features.length ? 'Start again' : 'Next step'} <ArrowRight size={15}/></button>
          </div>
        </div>
      </section>

      {seedDataEnabled && <section className="marketing-stats" data-reveal aria-labelledby="demo-stats-title"><div className="marketing-stats-heading"><span className="marketing-kicker">Inside the demo workspace</span><h2 id="demo-stats-title">A snapshot of HireFlow's reach.</h2><p>Illustrative platform scale markers, not live marketplace totals.</p></div><div className="marketing-stats-grid">{workspaceStats.map(([value,label,Icon],index)=><article className={`marketing-stat ${statsInView && activeStat === index ? 'workflow-active' : ''}`} key={label} style={{'--reveal-order':index}}><span><Icon size={20}/></span><strong>{value}</strong><small>{label}</small>{label === 'Companies' && <div className="company-logo-strip" aria-label={`Company logos: ${companyBrands.map(brand => brand.name).join(', ')}`}>{companyBrands.map(brand=><span className={`company-logo-mark company-logo-${brand.className}`} key={brand.name} title={brand.name} aria-hidden="true">{brand.mark === 'windows' ? <i><b/><b/><b/><b/></i> : brand.mark}</span>)}</div>}{label === 'Applicants' && <div className="stat-extra job-category-strip">{[...new Set(jobs.map(job => job.category))].slice(0,3).map(category=><span key={category}>{category}</span>)}</div>}{label === 'Candidate profiles' && <div className="stat-extra candidate-avatar-strip" aria-label="Sample candidate initials">{candidates.slice(0,4).map((candidate,avatarIndex)=><span key={candidate.email} className={`candidate-avatar avatar-tone-${avatarIndex}`}>{candidate.initials}</span>)}</div>}{label === 'Applications' && <div className="stat-extra application-stage-strip">{applicationStages.map((stage,stageIndex)=><span key={stage} className={`application-stage stage-${stageIndex}`}>{stage}</span>)}</div>}</article>)}</div></section>}

      <section className="marketing-how" id="how-it-works" data-reveal><div className="how-copy"><span className="marketing-kicker">How HireFlow works</span><h2>From your first search to your next opportunity.</h2><p>A focused process keeps your job search clear, so you can spend more time finding the right fit.</p><a className="marketing-text-link" href="/signup">Start your search <ArrowRight size={16}/></a></div>
        <div className="flow-experience"><div className={`flow-cards ${flowAnimating?'is-traveling':''}`} role="group" style={{'--flow-progress':(flowStep+(flowAnimating?1:0))/(steps.length-1),'--dot-left':`${12.5+((flowStep+(flowAnimating?1:0))/(steps.length-1))*75}%`,'--dot-top':`${29+((flowStep+(flowAnimating?1:0))/(steps.length-1))*270}px`,'--dot-start-left':`${12.5+(flowStep/(steps.length-1))*75}%`,'--dot-start-top':`${29+flowStep*90}px`}} aria-label="Four steps to organize your job search">
          <span className="flow-progress" aria-hidden="true"/>
          {flowAnimating&&<span className="flow-traveler" aria-hidden="true"/>}
          {steps.map(({icon:Icon,title,preview},index)=><button type="button" key={title} className={`flow-card ${flowStep===index?'active':''} ${selectedStep===index?'selected':''}`} style={{'--step-index':index}} aria-expanded={selectedStep===index} aria-controls="flow-step-detail" aria-pressed={selectedStep===index} onClick={()=>{setSelectedStep(index);setFlowStep(index);setFlowAnimating(false)}}>
            <span className="flow-node"><Icon size={19}/></span><span className="flow-step-label">STEP {String(index+1).padStart(2,'0')}</span><strong>{title}</strong><small>{preview}</small>{flowStep===index&&<span className="flow-active-tag">IN PROGRESS</span>}<span className="flow-learn-more">Learn more <ArrowRight size={12}/></span>
          </button>)}
        </div><article className="flow-detail" id="flow-step-detail" role="region" aria-live="polite" aria-labelledby="flow-detail-title" key={selectedStep}><span className="flow-detail-number">{String(selectedStep+1).padStart(2,'0')}</span><div><h3 id="flow-detail-title">{steps[selectedStep].title}</h3><p>{steps[selectedStep].detail}</p></div><a href="/signup" aria-label="Create your HireFlow account"><ArrowRight size={17}/></a></article></div>
      </section>

      <section className="marketing-cta" data-reveal><div><span className="marketing-kicker">Your next step starts here</span><h2>Ready to take the next step in your career?</h2><p>Explore opportunities, create your profile, or start hiring with HireFlow.</p></div><div className="marketing-cta-actions"><a className="marketing-button secondary" href="/jobs">Explore jobs <ArrowRight size={17}/></a><a className="marketing-button" href="/signup">Create your profile <ArrowRight size={17}/></a><a className="marketing-text-link" href="/signup?role=recruiter">Start hiring <ArrowRight size={16}/></a></div></section>
    </main>

    <footer className="marketing-footer" data-reveal><div className="footer-brand"><a className="marketing-logo" href="/"><Logo /></a><p>A clearer path to finding meaningful work and the teams behind it.</p></div><div className="footer-links"><div><b>Explore</b><a href="/">Home</a><a href="#job-search">Job search</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="/dashboard">Dashboard</a></div><div><b>Your account</b><a href="/login">Log in</a><a href="/signup">Sign up</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} HireFlow</span><span>Find your next opportunity.</span></div></footer>
  </div>
}
