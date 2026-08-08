/* Wrapper adapter: selects Redis-backed idempotency when REDIS_URL is set and reachable,
   otherwise falls back to file-backed adapter. Keeps same exported functions: idempotencyGet, idempotencySet */

let impl: any = null

async function loadImpl(){
  if (impl) return impl
  if (process.env.REDIS_URL) {
    try {
      // dynamic import to avoid hard dependency in environments without redis
      const redisImpl = await import('./idempotency-redis')
      // perform a quick health check
      const ok = await redisImpl.checkHealth()
      if (ok) {
        impl = redisImpl
        return impl
      }
      // fall through to file
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Redis idempotency adapter unavailable, falling back to file adapter', err)
    }
  }
  const fileImpl = await import('./idempotency-file')
  impl = {
    idempotencyGet: fileImpl.idempotencyGetFile,
    idempotencySet: fileImpl.idempotencySetFile
  }
  return impl
}

export async function idempotencyGet(key: string){
  const i = await loadImpl()
  return i.idempotencyGet ? await i.idempotencyGet(key) : await i.idempotencyGetFile(key)
}

export async function idempotencySet(key: string, entry: any){
  const i = await loadImpl()
  return i.idempotencySet ? await i.idempotencySet(key, entry) : await i.idempotencySetFile(key, entry)
}
