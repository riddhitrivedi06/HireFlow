import { useEffect, useRef, useState } from 'react'

let googleScriptPromise

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[data-google-identity-services]')
      const script = existingScript || document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentityServices = 'true'
      script.onload = () => window.google?.accounts?.id ? resolve() : reject(new Error('Google sign-in did not load.'))
      script.onerror = () => reject(new Error('Could not load Google sign-in. Check your connection and try again.'))
      if (!existingScript) document.head.appendChild(script)
      else if (window.google?.accounts?.id) resolve()
    }).catch(error => {
      googleScriptPromise = undefined
      throw error
    })
  }
  return googleScriptPromise
}

export default function GoogleSignInButton({ onCredential, onError }) {
  const containerRef = useRef(null)
  const onCredentialRef = useRef(onCredential)
  const onErrorRef = useRef(onError)
  const [loading, setLoading] = useState(Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID))
  const [loadError, setLoadError] = useState('')
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

  onCredentialRef.current = onCredential
  onErrorRef.current = onError

  useEffect(() => {
    if (!clientId) return undefined
    let active = true
    setLoading(true)
    setLoadError('')
    loadGoogleIdentityServices().then(() => {
      if (!active || !containerRef.current) return
      const target = containerRef.current
      target.replaceChildren()
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async response => {
          if (!response?.credential) {
            onErrorRef.current?.('Google did not return an ID token. Please try again.')
            return
          }
          try { await onCredentialRef.current?.(response.credential) }
          catch (error) { onErrorRef.current?.(error?.message || 'Google sign-in failed. Please try again.') }
        },
      })
      const width = Math.max(240, Math.min(400, Math.floor(target.getBoundingClientRect().width || 360)))
      window.google.accounts.id.renderButton(target, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width,
      })
      setLoading(false)
    }).catch(error => {
      if (!active) return
      setLoadError(error.message || 'Google sign-in could not be loaded.')
      setLoading(false)
    })
    return () => { active = false }
  }, [clientId])

  return <div className="google-signin-area">
    {clientId
      ? <>
          <div className="google-signin-frame" ref={containerRef} />
          {loading && <div className="google-signin-loading" role="status">Loading Google sign-in…</div>}
          {loadError && <div className="google-signin-loading google-signin-error" role="alert">{loadError}</div>}
        </>
      : <button className="google-signin-unconfigured" type="button" onClick={() => onErrorRef.current?.('Google sign-in is not configured yet. Set VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID, then restart the app.') }>
          <span className="google-signin-mark" aria-hidden="true">G</span>
          <span>Continue with Google</span>
        </button>}
  </div>
}
