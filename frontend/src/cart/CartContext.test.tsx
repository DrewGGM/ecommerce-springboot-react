import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Product } from '../types'
import { CartProvider, useCart } from './CartContext'

const mouse: Product = { id: 1, name: 'Mouse', description: null, category: 'Electronics', price: 25.9 }
const book: Product = { id: 2, name: 'Book', description: null, category: 'Books', price: 32 }

describe('CartContext', () => {
  it('groups repeated products, totals the cart and removes items', () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider })

    act(() => {
      result.current.add(mouse)
      result.current.add(mouse)
      result.current.add(book)
    })
    expect(result.current.items).toHaveLength(2)
    expect(result.current.count).toBe(3)
    expect(result.current.total).toBeCloseTo(83.8)

    act(() => result.current.remove(mouse.id))
    expect(result.current.items.map((item) => item.product.name)).toEqual(['Book'])
  })
})
