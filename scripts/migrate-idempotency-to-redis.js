#!/usr/bin/env node
// scripts/migrate-idempotency-to-redis.js
// Reads .data/idempotency.json and writes entries into Redis with same keys and TTL.

const fs = require('fs')
const path = require('path')

async function main(){
  const REDIS_URL = process.env.REDIS_URL
  if (!REDIS_URL) {
    console.error('REDIS_URL not set. Aborting migration.')
    process.exit(2)
  }
  const { default: Redis } = require('ioredis')
  const client = new Redis(REDIS_URL)

  const DATA_DIR = path.resolve(process.cwd(), '.data')
  const STORE_FILE = path.join(DATA_DIR, 'idempotency.json')
  if (!fs.existsSync(STORE_FILE)){
    console.log('No idempotency file found; nothing to migrate.')
    process.exit(0)
  }
  const raw = fs.readFileSync(STORE_FILE, 'utf-8')
  let store = {}
  try { store = JSON.parse(raw) } catch(e){ console.error('Failed to parse store', e); process.exit(1) }

  const TTL_SECONDS = 60 * 60 * 24
  const migrated = {}
  for (const k of Object.keys(store)){
    const entry = store[k]
    try {
      const val = JSON.stringify(entry)
      await client.set(k, val, 'EX', TTL_SECONDS, 'NX')
      migrated[k] = true
    } catch(e){ console.error('Failed to write key', k, e) }
  }

  // archive original file
  const archive = path.join(DATA_DIR, `archived-idempotency-${Date.now()}.json`)
  fs.renameSync(STORE_FILE, archive)
  console.log('Migration complete. Archived original to', archive)
  process.exit(0)
}

main()
