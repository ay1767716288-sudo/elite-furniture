'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Trash2, ShoppingBag } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { cart, fetchCart, updateItem, removeItem, isLoading } = useCartStore()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => { if (isAuthenticated) fetchCart() }, [isAuthenticated])

  const handleUpdate = async (id: number, qty: number) => {
    try { await updateItem(id, qty) }
    catch (e: any) { toast.error(e?.response?.data?.message ?? 'Error updating cart.') }
  }

  const handleRemove = async (id: number) => {
    try { await removeItem(id); toast.success('Item removed.') }
    catch { toast.error('Could not remove item.') }
  }

  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <main className="pt-16 page-container py-24 text-center">
          <ShoppingBag size={48} className="mx-auto text-stone-300 mb-4" />
          <p className="text-stone-500 mb-4">Please sign in to view your cart.</p>
          <Link href="/auth/login" className="btn-primary">Sign in</Link>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-stone-50">
        <div className="page-container py-12">
          <h1 className="section-title mb-8">Your cart</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="card p-4 flex gap-4 animate-pulse">
                  <div className="w-24 h-24 bg-stone-200 rounded-sm flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-stone-200 rounded w-1/2" />
                    <div className="h-4 bg-stone-200 rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : !cart || cart.items.length === 0 ? (
            <div className="py-24 text-center">
              <ShoppingBag size={48} className="mx-auto text-stone-300 mb-4" />
              <p className="text-stone-500 mb-6">Your cart is empty.</p>
              <Link href="/shop" className="btn-primary">Browse products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Items */}
              <div className="lg:col-span-2 space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="card p-4 flex gap-4">
                    {/* Image */}
                    <Link href={`/product/${item.product.slug}`}
                      className="w-24 h-24 relative bg-stone-100 rounded-sm flex-shrink-0 overflow-hidden">
                      {item.product.images?.[0] && (
                        <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                      )}
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/product/${item.product.slug}`}>
                        <h3 className="font-serif text-stone-900 hover:text-brand-700 transition-colors truncate">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-stone-400 mb-2">{item.product.category}</p>
                      <p className="text-sm font-medium text-stone-900">
                        EGP {item.product.current_price.toLocaleString()}
                      </p>
                    </div>

                    {/* Qty + Remove */}
                    <div className="flex flex-col items-end justify-between">
                      <button onClick={() => handleRemove(item.id)}
                        className="text-stone-400 hover:text-red-500 transition-colors p-1">
                        <Trash2 size={16} />
                      </button>
                      <div className="flex items-center border border-stone-200 rounded-sm">
                        <button onClick={() => handleUpdate(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-2.5 py-1.5 text-stone-600 hover:bg-stone-50 disabled:opacity-40 text-sm">−</button>
                        <span className="px-3 py-1.5 text-sm border-x border-stone-200">{item.quantity}</span>
                        <button onClick={() => handleUpdate(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="px-2.5 py-1.5 text-stone-600 hover:bg-stone-50 disabled:opacity-40 text-sm">+</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="lg:col-span-1">
                <div className="card p-6 sticky top-24">
                  <h2 className="font-serif text-xl text-stone-900 mb-6">Order summary</h2>
                  <div className="space-y-3 text-sm mb-6">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal ({cart.count} items)</span>
                      <span>EGP {cart.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>Shipping</span>
                      <span>{cart.shipping_cost === 0 ? <span className="text-emerald-600">Free</span> : `EGP ${cart.shipping_cost}`}</span>
                    </div>
                    {cart.shipping_cost > 0 && (
                      <p className="text-xs text-stone-400">Add EGP {(500 - cart.subtotal).toLocaleString()} more for free shipping</p>
                    )}
                    <hr className="border-stone-100" />
                    <div className="flex justify-between font-medium text-stone-900 text-base">
                      <span>Total</span>
                      <span>EGP {cart.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <Link href="/checkout" className="btn-primary w-full text-center block">
                    Proceed to checkout
                  </Link>
                  <Link href="/shop" className="btn-ghost w-full text-center block mt-2 text-sm">
                    Continue shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
