const fs = require('node:fs')
const path = require('node:path')

const storePath = process.env.DATA_FILE || path.join(__dirname, 'data', 'store.json')

function readStore() {
  try {
    return JSON.parse(fs.readFileSync(storePath, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    fs.mkdirSync(path.dirname(storePath), { recursive: true })
    const initial = { jobs: [], companies: [], candidates: [], recruiters: [], applications: [], monthly: [] }
    initial.users ||= []
    initial.sessions ||= []
    writeStore(initial)
    return initial
  }
}

function writeStore(data) {
  fs.mkdirSync(path.dirname(storePath), { recursive: true })
  const temporaryPath = `${storePath}.tmp`
  fs.writeFileSync(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  fs.renameSync(temporaryPath, storePath)
}

module.exports = { readStore, writeStore }
