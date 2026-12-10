import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, Compass, FileCheck2, LineChart, Menu, Search, Sparkles, X } from 'lucide-react'
import Logo from '../components/Logo'

const features = [
  { icon: Compass, title: 'Discover jobs', text: 'Explore opportunities by role, location, and the kind of work you want to do.' },
  { icon: FileCheck2, title: 'Apply with ease', text: 'Keep your job search moving with a clear, straightforward application flow.' },
  { icon: LineChart, title: 'Track applications', text: 'See where each application stands and keep your next steps in view.' },
  { icon: Building2, title: 'Meet great teams', text: 'Find companies and opportunities that fit your goals and experience.' },
]

const steps = ['Create your account', 'Discover suitable jobs', 'Apply to opportunities', 'Track your applications']

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <div className="marketing-site">
    <header className="marketing-nav">
      <a className="marketing-logo" href="/" aria-label="HireFlow home"><Logo /></a>
      <nav className={menuOpen ? 'mobile-open' : ''} aria-label="Main navigation">
        <a href="/" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#how-it-works" onClick={closeMenu}>How it works</a>
      </nav>
      <div className="marketing-nav-actions"><a className="marketing-login" href="/login">Log in</a><a className="marketing-button small" href="/signup">Get started <ArrowRight size={15}/></a><button className="nav-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen?<X size={19}/>:<Menu size={19}/>}</button></div>
    </header>

    <main>
      <section className="marketing-hero">
        <div className="hero-copy">
          <span className="marketing-kicker"><Sparkles size={14}/> A clearer path to your next role</span>
          <h1>Find the right opportunity.<br/><span>Build the right career.</span></h1>
          <p>Discover roles that match your ambitions, apply with confidence, and keep every opportunity moving forward with HireFlow.</p>
          <div className="hero-actions"><a className="marketing-button" href="/signup">Get started <ArrowRight size={17}/></a><a className="marketing-button secondary" href="/login">Log in</a></div>
          <div className="hero-points"><span><CheckCircle2 size={15}/> Your search, organized</span><span><CheckCircle2 size={15}/> Opportunities in one place</span></div>
        </div>
        <div className="hero-visual" aria-label="Illustration of a job search dashboard">
          <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
          <div className="visual-window"><div className="visual-window-top"><span/><span/><span/><b>Find your next role</b></div>
            <div className="visual-search"><Search size={15}/><span>Product designer</span><span className="visual-search-filter">Remote</span></div>
            <div className="visual-result featured"><div className="visual-company-icon violet">L</div><div><b>Senior Product Designer</b><small>Layers · Remote · Full-time</small></div><span className="visual-match">Great match</span></div>
            <div className="visual-result"><div className="visual-company-icon blue">N</div><div><b>Product Design Lead</b><small>Northstar · New York · Hybrid</small></div><span className="visual-arrow">↗</span></div>
            <div className="visual-result"><div className="visual-company-icon mint">F</div><div><b>UX Researcher</b><small>Forma · San Francisco</small></div><span className="visual-arrow">↗</span></div>
            <div className="visual-status"><span><i/> Application progress</span><b>In review</b><div className="visual-progress"><i/></div></div>
          </div>
          <div className="hero-float-card"><span><BriefcaseBusiness size={16}/></span><div><b>Your next chapter</b><small>Starts with one search</small></div></div>
        </div>
      </section>

      <section className="marketing-features" id="features"><div className="marketing-section-heading"><span className="marketing-kicker">A job search that works for you</span><h2>Make every next step feel simpler.</h2><p>Everything you need to move from discovery to application, in one thoughtful place.</p></div>
        <div className="feature-grid">{features.map(({icon:Icon,title,text},i)=><article className="feature-card" key={title}><span className={`feature-icon feature-tone-${i}`}><Icon size={20}/></span><h3>{title}</h3><p>{text}</p><a href="/signup" aria-label={`Get started: ${title}`}><ArrowRight size={16}/></a></article>)}</div>
      </section>

      <section className="marketing-how" id="how-it-works"><div className="how-copy"><span className="marketing-kicker">How HireFlow works</span><h2>From your first search to your next opportunity.</h2><p>A focused process keeps your job search clear, so you can spend more time finding the right fit.</p><a className="marketing-text-link" href="/signup">Start your search <ArrowRight size={16}/></a></div><ol className="steps-list">{steps.map((step,i)=><li key={step}><span>{String(i+1).padStart(2,'0')}</span><div><b>{step}</b><small>{['Set up your profile and tell us what you are looking for.','Browse roles that fit your skills, interests, and preferences.','Share your details and take the next step with confidence.','Stay on top of your progress from one simple view.'][i]}</small></div></li>)}</ol></section>

      <section className="marketing-cta"><div><span className="marketing-kicker">Your next step starts here</span><h2>Ready to take the next step in your career?</h2><p>Build momentum toward a role that feels right for you.</p></div><a className="marketing-button" href="/signup">Create your account <ArrowRight size={17}/></a></section>
    </main>

    <footer className="marketing-footer"><div className="footer-brand"><a className="marketing-logo" href="/"><Logo /></a><p>A clearer path to finding meaningful work and the teams behind it.</p></div><div className="footer-links"><div><b>Explore</b><a href="/">Home</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="/dashboard">Dashboard</a></div><div><b>Your account</b><a href="/login">Log in</a><a href="/signup">Sign up</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} HireFlow</span><span>Find your next opportunity.</span></div></footer>
  </div>
}
