'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import Link from 'next/link'

const schema = z.object({
  name:    z.string().min(2,  'Full name is required'),
  phone:   z.string().min(8,  'Valid phone number is required'),
  address: z.string().min(10, 'Full address is required'),
  city:    z.string().min(2,  'City is required'),
  notes:   z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const router              = useRouter()
  const { cart, fetchCart } = useCartStore()
  const { isAuthenticated, user } = useAuthStore()
  const [placing, setPlacing]    = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? '' },
  })

  useEffect(() => { if (isAuthenticated) fetchCart() }, [isAuthenticated])

  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <main className="pt-16 page-container py-24 text-center">
          <p className="text-stone-500 mb-4">Please sign in to checkout.</p>
          <Link href="/auth/login" className="btn-primary">Sign in</Link>
        </main>
        <Footer />
      </>
    )
  }

  const onSubmit = async (data: FormData) => {
    setPlacing(true)
    try {
      const { data: res } = await api.post('/orders', {
        shipping_address: {
          name:    data.name,
          phone:   data.phone,
          address: data.address,
          city:    data.city,
        },
        notes: data.notes || undefined,
      })
      toast.success(`Order placed! #${res.order.order_number}`)
      router.push(`/orders/${res.order.id}`)
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Could not place order.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-stone-50">
        <div className="page-container py-12">
          <h1 className="section-title mb-8">Checkout</h1>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Shipping Form */}
              <div className="lg:col-span-2 space-y-6">
                <div className="card p-6">
                  <h2 className="font-serif text-xl text-stone-900 mb-6">Shipping address</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {[
                      { id: 'name',    label: 'Full name',    placeholder: 'Ahmed Mohamed',   col: 'sm:col-span-1' },
                      { id: 'phone',   label: 'Phone number', placeholder: '+20 10 1234 5678', col: 'sm:col-span-1' },
                      { id: 'address', label: 'Full address', placeholder: '12 El Tahrir St, Dokki', col: 'sm:col-span-2' },
                      { id: 'city',    label: 'City',         placeholder: 'Cairo',            col: 'sm:col-span-1' },
                    ].map(({ id, label, placeholder, col }) => (
                      <div key={id} className={col}>
                        <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
                        <input
                          {...register(id as keyof FormData)}
                          placeholder={placeholder}
                          className="input-field"
                        />
                        {errors[id as keyof FormData] && (
                          <p className="text-red-500 text-xs mt-1">{errors[id as keyof FormData]?.message}</p>
                        )}
                      </div>
                    ))}

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1.5">Notes (optional)</label>
                      <textarea
                        {...register('notes')}
                        rows={3}
                        placeholder="Any special instructions for your order…"
                        className="input-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment */}
                <div className="card p-6">
                  <h2 className="font-serif text-xl text-stone-900 mb-4">Payment method</h2>
                  <div className="flex items-center gap-3 p-4 border-2 border-brand-700 rounded-sm bg-brand-50/30">
                    <div className="w-4 h-4 rounded-full border-2 border-brand-700 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-brand-700" />
                    </div>
                    <div>
                      <p className="font-medium text-stone-900">Cash on Delivery</p>
                      <p className="text-sm text-stone-500">Pay when your order arrives at your door</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="card p-6 sticky top-24">
                  <h2 className="font-serif text-xl text-stone-900 mb-6">Order summary</h2>
                  <div className="space-y-2 text-sm mb-4 max-h-48 overflow-y-auto">
                    {cart?.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-stone-600">
                        <span className="truncate mr-2">{item.product.name} ×{item.quantity}</span>
                        <span className="flex-shrink-0">EGP {(item.product.current_price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <hr className="border-stone-100 mb-4" />
                  <div className="space-y-2 text-sm mb-6">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal</span>
                      <span>EGP {cart?.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>Shipping</span>
                      <span>{cart?.shipping_cost === 0 ? <span className="text-emerald-600">Free</span> : `EGP ${cart?.shipping_cost}`}</span>
                    </div>
                    <hr className="border-stone-100" />
                    <div className="flex justify-between font-semibold text-stone-900 text-base">
                      <span>Total</span>
                      <span>EGP {cart?.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <button type="submit" disabled={placing} className="btn-primary w-full">
                    {placing ? 'Placing order…' : 'Place order'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  )
}
