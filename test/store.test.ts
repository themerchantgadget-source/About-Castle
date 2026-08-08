import { describe, it, expect, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import { useStore } from '../../src/store/useStore'

describe('store cart operations', () => {
  beforeEach(() => {
    // reset store
    act(() => {
      useStore.setState({ cart: [], selection: null } as any)
    })
  })

  it('addToCart adds new item and increments qty for same sku', () => {
    act(() => {
      useStore.getState().addToCart({ id: 'p1', title: 'Phone', sku: 's1', price: 100, qty: 1 })
    })
    expect(useStore.getState().cart.length).toBe(1)
    expect(useStore.getState().cart[0].qty).toBe(1)

    act(() => {
      useStore.getState().addToCart({ id: 'p1', title: 'Phone', sku: 's1', price: 100, qty: 2 })
    })
    expect(useStore.getState().cart.length).toBe(1)
    expect(useStore.getState().cart[0].qty).toBe(3)
  })
})
