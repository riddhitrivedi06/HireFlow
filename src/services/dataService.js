import { apiConfig, seedDataEnabled } from '../config/api'
import * as seed from '../data/mockData'
import { replaceCollections } from '../data/mockData'
import { apiRequest } from './apiClient'

export async function getCollection(name) {
  if (seedDataEnabled) return seed[name] || []
  const endpoint = apiConfig.endpoints[name]
  if (!endpoint) throw new Error(`Unknown data collection: ${name}`)
  return apiRequest(endpoint)
}

export async function loadCollections() {
  const names = Object.keys(apiConfig.endpoints)
  const results = await Promise.all(names.map(async name => [name, await getCollection(name)]))
  replaceCollections(Object.fromEntries(results.filter(([name, records]) => Array.isArray(seed[name]) && Array.isArray(records))))
}

export function createRecord(name, record) {
  const endpoint = apiConfig.endpoints[name]
  if (!endpoint) throw new Error(`Unknown data collection: ${name}`)
  if (seedDataEnabled) {
    const localRecord = { ...record, id: crypto.randomUUID() }
    seed[name]?.push(localRecord)
    return Promise.resolve(localRecord)
  }
  return apiRequest(endpoint, { method: 'POST', body: record })
}

export function updateRecord(name, id, changes) {
  const endpoint = apiConfig.endpoints[name]
  if (!endpoint) throw new Error(`Unknown data collection: ${name}`)
  if (seedDataEnabled) {
    const record = seed[name]?.find(item => item.id === id)
    if (!record) return Promise.reject(new Error('Record not found.'))
    Object.assign(record, changes)
    return Promise.resolve(record)
  }
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes })
}

export function deleteRecord(name, id) {
  const endpoint = apiConfig.endpoints[name]
  if (!endpoint) throw new Error(`Unknown data collection: ${name}`)
  if (seedDataEnabled) {
    const index = seed[name]?.findIndex(item => item.id === id) ?? -1
    if (index < 0) return Promise.reject(new Error('Record not found.'))
    return Promise.resolve(seed[name].splice(index, 1)[0])
  }
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
