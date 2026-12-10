const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export const apiConfig = Object.freeze({
  baseUrl,
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 10000,
  endpoints: Object.freeze({
    jobs: '/jobs', companies: '/companies', candidates: '/candidates',
    recruiters: '/recruiters', applications: '/applications',
  }),
})

export const seedDataEnabled = import.meta.env.VITE_ENABLE_SEED_DATA !== 'false'
