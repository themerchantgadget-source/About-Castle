import axios from 'axios'
import { ApiResponseSchema, ApiResponse } from './schemas'

function sleep(ms: number){
  return new Promise((r)=>setTimeout(r, ms))
}

export async function fetchProductsWithValidation(){
  const maxAttempts = 4
  for (let attempt = 0; attempt < maxAttempts; attempt++){
    try {
      const res = await axios.get('/api/products', { timeout: 5000 })
      const parsed = ApiResponseSchema.parse(res.data)
      return parsed as ApiResponse
    } catch (err) {
      // jittered backoff
      const base = Math.pow(2, attempt) * 200
      const jitter = Math.floor(Math.random() * 100)
      const backoff = base + jitter
      // eslint-disable-next-line no-console
      console.warn(`products fetch attempt ${attempt} failed, retrying in ${backoff}ms`, err)
      await sleep(backoff)
    }
  }

  // final fallback to static JSON in public directory
  try {
    const fallback = await fetch('/data/fallback-products.json')
    if (!fallback.ok) throw new Error('fallback missing')
    const json = await fallback.json()
    const parsed = ApiResponseSchema.parse(json)
    // eslint-disable-next-line no-console
    console.warn('Using fallback products.json data')
    return parsed as ApiResponse
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to load products from API and fallback', err)
    throw err
  }
}
