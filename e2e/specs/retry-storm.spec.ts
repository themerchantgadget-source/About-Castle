import { test, expect } from '@playwright/test'

// Simulate multiple concurrent checkout requests with same idempotency key
test('concurrent checkout requests are idempotent', async ({ request }) => {
  const id = `concurrent-${Date.now()}`
  const payload = { cart: [{ sku: 'a1-128', qty: 1, price: 999 }], idempotencyKey: id }

  const tasks = Array.from({ length: 8 }).map(() => request.post('/api/checkout', { data: payload, headers: { 'idempotency-key': id } }))
  const results = await Promise.all(tasks)

  // allow for transient server errors, require at least one success
  const successful = results.filter(r => r.status() === 200)
  expect(successful.length).toBeGreaterThan(0)

  const bodies = await Promise.all(successful.map(r => r.json()))
  const orderIds = bodies.map(b => b.orderId).filter(Boolean)

  // All successful responses should have identical orderId
  const unique = Array.from(new Set(orderIds))
  expect(unique.length).toBe(1)
}, { timeout: 40_000 })
