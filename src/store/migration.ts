import { StoreStateSchema } from '../lib/schemas'

const STORAGE_KEY = 'about-market-store-v1'

export function repairPersistedStore(){
  try {
    if (typeof window === 'undefined') return
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      // Zustand persist wraps state; we expect an object with state keys
      StoreStateSchema.parse(parsed)
      // valid
      return
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Persisted store appears corrupt or outdated. Clearing persisted state.', err)
      localStorage.removeItem(STORAGE_KEY)
      // Optionally write an empty initial state here to maintain contract
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: [], selection: null }))
      return
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to repair persisted store', err)
  }
}
