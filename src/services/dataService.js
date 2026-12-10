import { apiConfig, seedDataEnabled } from '../config/api'
import * as seed from '../data/mockData'
import { request } from './apiClient'

export async function getCollection(name) {
  if (seedDataEnabled) return seed[name] || []
  const endpoint = apiConfig.endpoints[name]
  if (!endpoint) throw new Error(`Unknown data collection: ${name}`)
  return request(endpoint)
}

export async function loadCollections() {
  const names = Object.keys(apiConfig.endpoints)
  const results = await Promise.all(names.map(async name => [name, await getCollection(name)]))
  for (const [name, records] of results) {
    const target = seed[name]
    if (Array.isArray(target) && Array.isArray(records)) target.splice(0, target.length, ...records)
  }
}
