import React from 'react'
import { useStore } from '../store/useStore'

function formatMonthly(price:number, months=24){
  const monthly = +(price / months).toFixed(2)
  return `${monthly}/mo. for ${months} mo.`
}

export default function Pricing(){
  const selection = useStore((s)=>s.selection)
  const subtotal = useStore((s)=>s.subtotal)
  const cartSubtotal = subtotal()

  // default display when nothing selected
  if (!selection) return (
    <div className="py-6">
      <div className="text-base">No model selected</div>
      <div className="mt-3"><button className="px-4 py-2 bg-slate-900 text-white rounded hover:opacity-90">Choose model</button></div>
    </div>
  )

  // selection SKU price is not stored here; assume mapping client-side: simple stub for determinism
  const priceMap: Record<string, number> = {
    '17p-128': 1099,
    '17p-256': 1249,
    '17p-512': 1449,
    '17pm-256': 1199,
    '17pm-512': 1399,
    '17pm-1tb': 1649,
    'air-128': 799,
    'air-256': 949
  }

  const price = priceMap[selection.sku] ?? 1099

  return (
    <div className="py-6">
      <div className="flex items-baseline gap-3">
        <div className="text-2xl font-semibold">${price}</div>
        <div className="text-sm text-gray-500">or {formatMonthly(price)}</div>
      </div>

      <div className="mt-4 flex gap-3">
        <button
          className="px-4 py-2 bg-slate-900 text-white rounded hover:opacity-90"
          onClick={() => {
            // add to cart with defensive checks
            try {
              const item = { id: selection.productId, title: 'iPhone', sku: selection.sku, price, qty: 1 }
              // minor validation
              if (!item.sku) throw new Error('invalid sku')
              useStore.getState().addToCart(item)
            } catch (e) {
              // visible error management
              // eslint-disable-next-line no-console
              console.error('Add to cart error', e)
              alert('Unable to add to cart. Please try again.')
            }
          }}
        >Buy</button>
        <button className="px-4 py-2 border rounded">Learn more</button>
      </div>

      <div className="mt-4 text-sm text-gray-600">Cart subtotal: ${cartSubtotal.toFixed(2)}</div>
    </div>
  )
}
