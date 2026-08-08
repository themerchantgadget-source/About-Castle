import Redis from 'ioredis'

const TTL_SECONDS = 60 * 60 * 24 // 24 hours
let client: Redis | null = null

function getClient(){
  if (client) return client
  const url = process.env.REDIS_URL
  if (!url) throw new Error('REDIS_URL not configured')
  client = new Redis(url)
  client.on('error', (e) => { /* eslint-disable-next-line no-console */ console.error('redis error', e) })
  return client
}

export async function checkHealth(){
  try {
    const c = getClient()
    const res = await c.ping()
    return res === 'PONG'
  } catch (e) {
    return false
  }
}

// store value under key with TTL; return existing entry if present
export async function idempotencyGet(key: string){
  const c = getClient()
  const raw = await c.get(key)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch (e) {
    return null
  }
}

export async function idempotencySet(key: string, entry: any){
  const c = getClient()
  const value = JSON.stringify({ ...entry, createdAt: Date.now() })
  // Use SET NX EX to avoid overwriting existing idempotency entries
  const setRes = await c.set(key, value, 'EX', TTL_SECONDS, 'NX')
  if (setRes === null) {
    // key already exists, return existing
    const existing = await idempotencyGet(key)
    return existing
  }
  return entry
}
