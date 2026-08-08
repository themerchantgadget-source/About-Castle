import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'fs'
import path from 'path'

// Use the API handler directly
import checkoutHandler from '../pages/api/checkout'

function createReqRes({ body = {}, headers = {} } = {}){
  let status = 200
  let data: any = null
  const req: any = { method: 'POST', body, headers }
  const res: any = {
    status: (s: number) => { status = s; return res },
    json: (d: any) => { data = d; return res },
    setHeader: () => {}
  }
  return { req, res, getStatus: () => status, getData: () => data }
}

const IDEMPOTENCY_FILE = path.join(process.cwd(), '.data', 'idempotency.json')

describe('Checkout API idempotency and validation', () => {
  beforeEach(() => {
    // ensure clean idempotency store
    try { fs.unlinkSync(IDEMPOTENCY_FILE) } catch(e) { /* ignore */ }
  })

  afterEach(() => {
    try { fs.unlinkSync(IDEMPOTENCY_FILE) } catch(e) { /* ignore */ }
  })

  it('accepts a valid checkout and stores idempotency key', async () => {
    const id = `test-${Date.now()}`
    const { req, res, getStatus, getData } = createReqRes({ body: { cart: [{ sku: 'a1-128', qty: 1, price: 999 }], idempotencyKey: id }, headers: { 'idempotency-key': id } })

    // call handler
    await checkoutHandler(req, res)

    expect(getStatus()).toBe(200)
    const data = getData()
    expect(data).toBeTruthy()
    expect(data.orderId).toBeDefined()

    // idempotency file should contain the key
    const raw = fs.readFileSync(IDEMPOTENCY_FILE, 'utf-8')
    const store = JSON.parse(raw)
    expect(store[id]).toBeTruthy()
  })

  it('rejects checkout with price mismatch', async () => {
    const id = `test-${Date.now()}-pm`
    const { req, res, getStatus, getData } = createReqRes({ body: { cart: [{ sku: 'a1-128', qty: 1, price: 1 }], idempotencyKey: id }, headers: { 'idempotency-key': id } })

    await checkoutHandler(req, res)

    expect(getStatus()).toBe(400)
    const data = getData()
    expect(data).toBeTruthy()
    expect(data.error).toContain('Price mismatch')

    // Ensure idempotency file either not set or does not contain the key
    let exists = false
    try {
      const raw = fs.readFileSync(IDEMPOTENCY_FILE, 'utf-8')
      const store = JSON.parse(raw)
      exists = Boolean(store[id])
    } catch(e) { exists = false }
    expect(exists).toBe(false)
  })
})
