import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Layers2, LockKeyhole, Mail, UserRound } from 'lucide-react'
import GoogleSignInButton from '../components/GoogleSignInButton'
import { useAuth } from '../context/AuthContext'

function AuthBrand() {
  return <a className="auth-brand" href="/" aria-label="HireFlow home"><span><Layers2 size={20} /></span><b>HireFlow<span>.</span></b></a>
}

function PasswordField({ id, label, value, onChange, autoComplete, show, setShow, minLength }) {
  return <div className="auth-field"><label htmlFor={id}>{label}</label><div className="auth-input-wrap"><LockKeyhole size={16} /><input id={id} name={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} minLength={minLength} required /><button className="password-toggle" type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
}

function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) }

function AuthLayout({ children, signup = false }) {
  return <main className={`auth-page ${signup ? 'signup-page' : ''}`}><div className="auth-aside"><AuthBrand /><div><span className="marketing-kicker">{signup ? 'Make your next move' : 'A clearer path forward'}</span><h1>{signup ? 'Good work starts with the right connection.' : 'Your next opportunity is closer than you think.'}</h1><p>{signup ? 'Create your HireFlow profile and bring your career goals into focus.' : 'Bring your job search into focus and keep every next step in view.'}</p></div><a className="auth-back-link" href="/"><ArrowLeft size={15} /> Back to HireFlow</a></div><section className="auth-main"><div className="auth-card"><AuthBrand />{children}</div></section></main>
}

export function LoginPage() {
  const { signIn, signInWithGoogle, loading } = useAuth()
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [remember, setRemember] = useState(false), [show, setShow] = useState(false), [message, setMessage] = useState(''), [pending, setPending] = useState(false)
  async function continueWithGoogle(credential) {
    const { error } = await signInWithGoogle({ credential })
    if (error) throw error
    window.location.replace('/dashboard')
  }
  async function submit(event) {
    event.preventDefault(); setMessage('')
    if (!validEmail(email)) return setMessage('Enter a valid email address.')
    if (!password) return setMessage('Enter your password to continue.')
    setPending(true)
    try {
      const { error } = await signIn({ email: email.trim(), password, remember })
      if (error) throw error
      window.location.replace('/dashboard')
    } catch (error) { setMessage(error?.message || 'We couldn’t log you in. Please try again.') }
    finally { setPending(false) }
  }
  return <AuthLayout><span className="auth-eyebrow">WELCOME BACK</span><h2>Log in to HireFlow</h2><p className="auth-intro">Pick up where your next opportunity begins.</p><form onSubmit={submit} noValidate>
    <div className="auth-field"><label htmlFor="login-email">Email address</label><div className="auth-input-wrap"><Mail size={16} /><input id="login-email" type="email" value={email} onChange={e => { setEmail(e.target.value); setMessage('') }} autoComplete="email" placeholder="you@example.com" required /></div></div>
    <PasswordField id="login-password" label="Password" value={password} onChange={e => { setPassword(e.target.value); setMessage('') }} autoComplete="current-password" show={show} setShow={setShow} />
    <div className="auth-options"><label className="remember-option"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /><span>Remember me</span></label><button type="button" className="auth-link-button" onClick={() => setMessage('Enter your email and password to continue with your demo account.')}>Forgot password?</button></div>
    {message && <div className="auth-message" role="alert">{message}</div>}
    <button className="auth-submit" type="submit" disabled={pending || loading}>{pending ? 'Logging in…' : 'Log in'}</button>
  </form><div className="auth-divider"><span>or continue with</span></div><GoogleSignInButton onCredential={continueWithGoogle} onError={setMessage} /><p className="auth-switch">Don’t have an account? <a href="/signup">Sign up</a></p></AuthLayout>
}

export function SignupPage() {
  const { signUp, signInWithGoogle, loading } = useAuth()
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [confirm, setConfirm] = useState(''), [role, setRole] = useState(() => new URLSearchParams(window.location.search).get('role') === 'recruiter' ? 'recruiter' : 'job_seeker'), [terms, setTerms] = useState(false), [show, setShow] = useState(false), [showConfirm, setShowConfirm] = useState(false), [message, setMessage] = useState(''), [pending, setPending] = useState(false)
  async function continueWithGoogle(credential) {
    const { error } = await signInWithGoogle({ credential, role })
    if (error) throw error
    window.location.replace('/dashboard')
  }
  async function submit(event) {
    event.preventDefault(); setMessage('')
    if (name.trim().length < 2) return setMessage('Enter your full name to continue.')
    if (!validEmail(email)) return setMessage('Enter a valid email address.')
    if (password.length < 8) return setMessage('Your password must contain at least 8 characters.')
    if (password !== confirm) return setMessage('Your passwords do not match.')
    if (!['job_seeker', 'recruiter'].includes(role)) return setMessage('Choose an account type to continue.')
    if (!terms) return setMessage('Please accept the Terms & Conditions to continue.')
    setPending(true)
    try {
      const { error } = await signUp({ fullName: name, email: email.trim(), password, role })
      if (error) throw error
      window.location.replace('/dashboard')
    } catch (error) { setMessage(error?.message || 'We couldn’t create your account. Please try again.') }
    finally { setPending(false) }
  }
  return <AuthLayout signup><span className="auth-eyebrow">GET STARTED</span><h2>Create your account</h2><p className="auth-intro">A few details, then you’re ready to explore.</p><form onSubmit={submit} noValidate>
    <div className="auth-field"><label htmlFor="signup-name">Full name</label><div className="auth-input-wrap"><UserRound size={16} /><input id="signup-name" value={name} onChange={e => { setName(e.target.value); setMessage('') }} autoComplete="name" placeholder="Your name" required /></div></div>
    <div className="auth-field"><label htmlFor="signup-email">Email address</label><div className="auth-input-wrap"><Mail size={16} /><input id="signup-email" type="email" value={email} onChange={e => { setEmail(e.target.value); setMessage('') }} autoComplete="email" placeholder="you@example.com" required /></div></div>
    <PasswordField id="signup-password" label="Password" value={password} onChange={e => { setPassword(e.target.value); setMessage('') }} autoComplete="new-password" show={show} setShow={setShow} minLength={8} />
    <PasswordField id="signup-confirm" label="Confirm password" value={confirm} onChange={e => { setConfirm(e.target.value); setMessage('') }} autoComplete="new-password" show={showConfirm} setShow={setShowConfirm} />
    <div className="auth-field"><label htmlFor="signup-role">Account type</label><select id="signup-role" value={role} onChange={e => setRole(e.target.value)}><option value="job_seeker">Job Seeker</option><option value="recruiter">Recruiter</option></select></div>
    <label className="remember-option terms-option"><input type="checkbox" checked={terms} onChange={e => { setTerms(e.target.checked); setMessage('') }} /><span>I agree to the Terms &amp; Conditions</span></label>
    {message && <div className="auth-message" role="alert">{message}</div>}
    <button className="auth-submit" type="submit" disabled={pending || loading}>{pending ? 'Creating account…' : 'Create account'}</button>
  </form><div className="auth-divider"><span>or continue with</span></div><GoogleSignInButton onCredential={continueWithGoogle} onError={setMessage} /><p className="auth-switch">Already have an account? <a href="/login">Log in</a></p></AuthLayout>
}
