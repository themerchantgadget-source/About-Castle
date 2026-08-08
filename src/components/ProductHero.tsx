import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../store/useStore'
import Pricing from './Pricing'
import { fetchProductsWithValidation } from '../lib/api'
import type { Product } from '../lib/schemas'

export default function ProductHero(){
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const setSelection = useStore((s) => s.setSelection)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      setLoading(true)
      try {
        const data = await fetchProductsWithValidation()
        if (cancelled) return
        setProducts(data.products)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to load products', err)
        setError('Unable to load products. Please try again later.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [])

  if (loading) return <div className="p-12 text-center">Loading featured products…</div>
  if (error) return <div className="p-12 text-center text-red-600">{error}</div>

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-4xl font-semibold">Shop iPhone</h1>
          <p className="mt-3 text-lg text-gray-600">Choose iPhone 17 Pro or Pro Max — pick a finish, storage, and carrier. Prices and monthly installments update dynamically.</p>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <motion.button
                key={p.id}
                whileHover={{ scale: 1.02 }}
                className="rounded-lg p-4 bg-white card-shadow flex flex-col items-start"
                onClick={() => setSelection({ productId: p.id, sku: p.variants[0].sku, storage: p.variants[0].storage })}
                aria-label={`Select ${p.title}`}
              >
                <div className="text-sm text-gray-500">{p.title}</div>
                <div className="mt-1 font-medium">{p.tagline}</div>
                <div className="mt-2 text-lg font-semibold">${p.basePrice}</div>
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 card-shadow">
            <h3 className="text-sm text-gray-500">Selected Configuration</h3>
            <Pricing />
          </div>
        </div>
      </div>
    </section>
  )
}
