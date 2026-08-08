import { test, expect } from '@playwright/test'

// Happy path: valid checkout and idempotency

test('checkout happy path and idempotency', async ({ request }) => {
  const id = `e2e-${Date.now()}`
  const payload = { cart: [{ sku: 'a1-128', qty: 1, price: 999 }], idempotencyKey: id }

  const r1 = await request.post('/api/checkout', { data: payload, headers: { 'idempotency-key': id } })
  expect(r1.status()).toBe(200)
  const body1 = await r1.json()
  expect(body1.orderId).toBeTruthy()

  // repeat with same id should get same response (idempotent)
  const r2 = await request.post('/api/checkout', { data: payload, headers: { 'idempotency-key': id } })
  expect(r2.status()).toBe(200)
  const body2 = await r2.json()
  expect(body2.orderId).toBe(body1.orderId)
}, { timeout: 30_000 })

test('checkout rejects price mismatch', async ({ request }) => {
  const id = `e2e-pm-${Date.now()}`
  const payload = { cart: [{ sku: 'a1-128', qty: 1, price: 1 }], idempotencyKey: id }
  const r = await request.post('/api/checkout', { data: payload, headers: { 'idempotency-key': id } })
  // accept either 400 or 422 depending on validation path
  expect([400, 422].includes(r.status())).toBeTruthy()
  const body = await r.json()
  expect(body.error || '').toContain('Price mismatch')
})
