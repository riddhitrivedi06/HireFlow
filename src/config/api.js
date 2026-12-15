const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')

export const apiConfig = Object.freeze({
  baseUrl,
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 10000,
  seedDataEnabled: import.meta.env.VITE_ENABLE_SEED_DATA === 'true',
  endpoints: Object.freeze({
    jobs: '/jobs',
    companies: '/companies',
    candidates: '/candidates',
    recruiters: '/recruiters',
    applications: '/applications',
    monthly: '/monthly',
  }),
})

export const seedDataEnabled = apiConfig.seedDataEnabled
