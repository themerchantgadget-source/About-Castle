import { describe, it, expect } from 'vitest'
import fallback from '../public/data/fallback-products.json'
import { ApiResponseSchema } from '../src/lib/schemas'

describe('API contract parity', () => {
  it('fallback products.json matches ApiResponseSchema', () => {
    const parsed = ApiResponseSchema.parse(fallback)
    expect(parsed).toBeTruthy()
    expect(parsed.products.length).toBeGreaterThan(0)
  })
})
