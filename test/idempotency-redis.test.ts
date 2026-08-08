import { describe, it, expect } from 'vitest'

// Skip Redis tests if REDIS_URL not configured
const REDIS_URL = process.env.REDIS_URL
if (!REDIS_URL) {
  describe('idempotency-redis tests (skipped)', () => {
    it('skipped because REDIS_URL is not set', () => {
      expect(true).toBe(true)
    })
  })
} else {
  describe('idempotency-redis basic integration', () => {
    it('connects to redis', async () => {
      const { default: Redis } = await import('ioredis')
      const client = new Redis(REDIS_URL)
      const pong = await client.ping()
      expect(pong).toBe('PONG')
      await client.quit()
    })
  })
}
