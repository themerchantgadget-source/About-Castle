import create from 'zustand'
import { persist } from 'zustand/middleware'

type CartItem = {
  id: string
  title: string
  sku: string
  price: number
  qty: number
}

type Selection = {
  productId: string
  sku: string
  storage: string
}

type Store = {
  cart: CartItem[]
  selection: Selection | null
  addToCart: (item: CartItem) => void
  removeFromCart: (sku: string) => void
  updateQty: (sku: string, qty: number) => void
  setSelection: (s: Selection) => void
  subtotal: () => number
}

// Lightweight persisted store. Persistence is optional but safe; includes versioning guard.
export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      cart: [],
      selection: null,
      addToCart: (item) => {
        const existing = get().cart.find((c) => c.sku === item.sku)
        if (existing) {
          set({ cart: get().cart.map((c) => (c.sku === item.sku ? { ...c, qty: c.qty + item.qty } : c)) })
          return
        }
        set({ cart: [...get().cart, item] })
      },
      removeFromCart: (sku) => set({ cart: get().cart.filter((c) => c.sku !== sku) }),
      updateQty: (sku, qty) => set({ cart: get().cart.map((c) => (c.sku === sku ? { ...c, qty } : c)) }),
      setSelection: (s) => set({ selection: s }),
      subtotal: () => get().cart.reduce((s, i) => s + i.price * i.qty, 0)
    }),
    {
      name: 'about-market-store-v1',
      partialize: (state) => ({ cart: state.cart, selection: state.selection })
    }
  )
)
