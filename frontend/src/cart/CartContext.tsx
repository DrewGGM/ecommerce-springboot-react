import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../types'

const STORAGE_KEY = 'shop.cart'

interface CartItem {
  product: Product
  quantity: number
}

interface CartState {
  items: CartItem[]
  count: number
  total: number
  add: (product: Product) => void
  remove: (productId: number) => void
  clear: () => void
}

const CartContext = createContext<CartState | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartState>(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    add: (product) =>
      setItems((current) =>
        current.some((item) => item.product.id === product.id)
          ? current.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
          : [...current, { product, quantity: 1 }],
      ),
    remove: (productId) => setItems((current) => current.filter((item) => item.product.id !== productId)),
    clear: () => setItems([]),
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
