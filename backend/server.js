const express = require('express')
const cors = require('cors')
const crypto = require('node:crypto')
const { promisify } = require('node:util')
const { OAuth2Client } = require('google-auth-library')
require('dotenv').config()
const { readStore, writeStore } = require('./store')

const app = express()
const PORT = Number(process.env.PORT) || 5000
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7
const scrypt = promisify(crypto.scrypt)
const googleAuthClient = new OAuth2Client()
const allowedCollections = new Set(['jobs', 'companies', 'candidates', 'recruiters', 'applications', 'monthly'])
const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'hireflow-local-development-secret-change-me')

if (!jwtSecret) throw new Error('JWT_SECRET must be set in production.')

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174').split(',').map(value => value.trim()).filter(Boolean)
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true)
  return callback(new Error('This origin is not allowed by CORS.'))
} }))
app.use(express.json({ limit: '1mb' }))

function publicUser(user) {
  return { id: user.id, email: user.email, user_metadata: { full_name: user.fullName, role: user.role } }
}

function createToken(userId, sessionId) {
  const payload = Buffer.from(JSON.stringify({ userId, sessionId, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS })).toString('base64url')
  const signature = crypto.createHmac('sha256', jwtSecret).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

function verifyToken(token) {
  const [payload, signature] = String(token || '').split('.')
  if (!payload || !signature) return null
  const expected = crypto.createHmac('sha256', jwtSecret).update(payload).digest()
  let provided
  try { provided = Buffer.from(signature, 'base64url') } catch { return null }
  if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return data.exp > Math.floor(Date.now() / 1000) ? data : null
  } catch { return null }
}

function requireAuth(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  const claims = verifyToken(token)
  if (!claims) return res.status(401).json({ error: 'Your session is invalid or expired. Please log in again.' })
  const data = readStore()
  const session = data.sessions.find(item => item.id === claims.sessionId && item.userId === claims.userId)
  const user = data.users.find(item => item.id === claims.userId)
  if (!session || !user) return res.status(401).json({ error: 'Your session is invalid or expired. Please log in again.' })
  req.user = user
  req.sessionId = session.id
  next()
}

async function issueSession(user, res) {
  const data = readStore()
  const session = { id: crypto.randomUUID(), userId: user.id, expiresAt: new Date(Date.now() + TOKEN_TTL_SECONDS * 1000).toISOString() }
  data.sessions = data.sessions.filter(item => Date.parse(item.expiresAt) > Date.now())
  data.sessions.push(session)
  writeStore(data)
  return res.json({ user: publicUser(user), token: createToken(user.id, session.id) })
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'HireFlow API' }))

app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const fullName = String(req.body?.fullName || '').trim()
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const role = String(req.body?.role || '')
    if (fullName.length < 2) return res.status(400).json({ error: 'Enter your full name.' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' })
    if (!['job_seeker', 'recruiter'].includes(role)) return res.status(400).json({ error: 'Choose a valid account type.' })
    const data = readStore()
    if (data.users.some(user => user.email === email)) return res.status(409).json({ error: 'An account already exists for this email. Log in instead.' })
    const salt = crypto.randomBytes(16).toString('hex')
    const passwordHash = (await scrypt(password, salt, 64)).toString('hex')
    if (readStore().users.some(existing => existing.email === email)) return res.status(409).json({ error: 'An account already exists for this email. Log in instead.' })
    const user = { id: crypto.randomUUID(), email, fullName, role, passwordHash, salt, createdAt: new Date().toISOString() }
    data.users.push(user)
    writeStore(data)
    return issueSession(user, res)
  } catch (error) { return next(error) }
})

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' })
    const user = readStore().users.find(item => item.email === email)
    if (!user) return res.status(401).json({ error: 'Email or password is incorrect.' })
    const submittedHash = await scrypt(password, user.salt, 64)
    const savedHash = Buffer.from(user.passwordHash, 'hex')
    if (savedHash.length !== submittedHash.length || !crypto.timingSafeEqual(savedHash, submittedHash)) return res.status(401).json({ error: 'Email or password is incorrect.' })
    return issueSession(user, res)
  } catch (error) { return next(error) }
})

app.post('/api/auth/google', async (req, res, next) => {
  try {
    const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim()
    if (!clientId) return res.status(503).json({ error: 'Google sign-in is not configured on this server.' })

    const credential = req.body?.credential
    if (typeof credential !== 'string' || !credential || credential.length > 16384) {
      return res.status(400).json({ error: 'Send a valid Google ID token.' })
    }

    const requestedRole = req.body?.role
    if (requestedRole !== undefined && !['job_seeker', 'recruiter'].includes(requestedRole)) {
      return res.status(400).json({ error: 'Choose a valid account type.' })
    }

    let payload
    try {
      const ticket = await googleAuthClient.verifyIdToken({ idToken: credential, audience: clientId })
      payload = ticket.getPayload()
    } catch {
      return res.status(401).json({ error: 'Google could not verify this sign-in. Please try again.' })
    }

    const now = Math.floor(Date.now() / 1000)
    const validIssuer = payload?.iss === 'accounts.google.com' || payload?.iss === 'https://accounts.google.com'
    if (!payload || payload.aud !== clientId || !validIssuer || !Number.isFinite(payload.exp) || payload.exp <= now) {
      return res.status(401).json({ error: 'Google could not verify this sign-in. Please try again.' })
    }
    if (payload.email_verified !== true || typeof payload.sub !== 'string' || !payload.sub || typeof payload.email !== 'string') {
      return res.status(403).json({ error: 'Use a Google account with a verified email address.' })
    }

    const email = payload.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(401).json({ error: 'Google returned an invalid email address.' })
    }

    const data = readStore()
    data.users ||= []
    data.sessions ||= []
    let user = data.users.find(item => item.googleSub === payload.sub)

    if (user) {
      const emailOwner = data.users.find(item => item.email === email && item.id !== user.id)
      if (emailOwner) return res.status(409).json({ error: 'This Google account email is already used by another account.' })
      user.email = email
      user.fullName = String(payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(' ') || user.fullName || email.split('@')[0]).trim()
    } else {
      // Google has verified this email, so linking it to an existing local account is safe.
      user = data.users.find(item => item.email === email)
      if (user) {
        user.googleSub = payload.sub
        user.fullName = String(payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(' ') || user.fullName || email.split('@')[0]).trim()
      } else {
        const fullName = String(payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(' ') || email.split('@')[0]).trim()
        user = {
          id: crypto.randomUUID(),
          email,
          fullName,
          role: requestedRole || 'job_seeker',
          googleSub: payload.sub,
          createdAt: new Date().toISOString(),
        }
        data.users.push(user)
      }
    }

    writeStore(data)
    return issueSession(user, res)
  } catch (error) { return next(error) }
})

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const data = readStore()
  data.sessions = data.sessions.filter(item => item.id !== req.sessionId)
  writeStore(data)
  return res.json({ success: true })
})

app.get('/api/:collection', requireAuth, (req, res) => {
  const { collection } = req.params
  if (!allowedCollections.has(collection)) return res.status(404).json({ error: 'Collection not found.' })
  return res.json(readStore()[collection] || [])
})

app.post('/api/:collection', requireAuth, (req, res) => {
  const { collection } = req.params
  if (!allowedCollections.has(collection)) return res.status(404).json({ error: 'Collection not found.' })
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ error: 'Send a JSON object.' })
  const data = readStore()
  const record = { ...req.body, id: crypto.randomUUID() }
  data[collection].push(record)
  writeStore(data)
  return res.status(201).json(record)
})

app.patch('/api/:collection/:id', requireAuth, (req, res) => {
  const { collection, id } = req.params
  if (!allowedCollections.has(collection)) return res.status(404).json({ error: 'Collection not found.' })
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ error: 'Send a JSON object.' })
  const data = readStore()
  const index = data[collection].findIndex(item => item.id === id)
  if (index < 0) return res.status(404).json({ error: 'Record not found.' })
  data[collection][index] = { ...data[collection][index], ...req.body, id }
  writeStore(data)
  return res.json(data[collection][index])
})

app.delete('/api/:collection/:id', requireAuth, (req, res) => {
  const { collection, id } = req.params
  if (!allowedCollections.has(collection)) return res.status(404).json({ error: 'Collection not found.' })
  const data = readStore()
  const originalLength = data[collection].length
  data[collection] = data[collection].filter(item => item.id !== id)
  if (data[collection].length === originalLength) return res.status(404).json({ error: 'Record not found.' })
  writeStore(data)
  return res.status(204).end()
})

app.use((error, _req, res, _next) => {
  if (error.message?.includes('CORS')) return res.status(403).json({ error: error.message })
  console.error(error)
  return res.status(500).json({ error: 'An unexpected server error occurred.' })
})

app.listen(PORT, () => console.log(`HireFlow API listening on port ${PORT}`))
