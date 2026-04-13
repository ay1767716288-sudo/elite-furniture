import { create } from 'zustand'
import type { Cart, CartItem } from '@/types'
import api from '@/lib/api'

interface CartState {
  cart:       Cart | null
  isLoading:  boolean
  fetchCart:  () => Promise<void>
  addItem:    (productId: number, quantity: number) => Promise<void>
  updateItem: (cartItemId: number, quantity: number) => Promise<void>
  removeItem: (cartItemId: number) => Promise<void>
  clearCart:  () => Promise<void>
  itemCount:  () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  cart:      null,
  isLoading: false,

  itemCount: () => get().cart?.count ?? 0,

  fetchCart: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/cart')
      set({ cart: data })
    } catch {
      set({ cart: null })
    } finally {
      set({ isLoading: false })
    }
  },

  addItem: async (productId, quantity) => {
    await api.post('/cart', { product_id: productId, quantity })
    await get().fetchCart()
  },

  updateItem: async (cartItemId, quantity) => {
    await api.put(`/cart/${cartItemId}`, { quantity })
    await get().fetchCart()
  },

  removeItem: async (cartItemId) => {
    await api.delete(`/cart/${cartItemId}`)
    await get().fetchCart()
  },

  clearCart: async () => {
    await api.delete('/cart')
    set({ cart: null })
  },
}))
