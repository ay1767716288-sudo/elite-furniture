'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import type { Order, Paginated } from '@/types'
import api from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import { clsx } from 'clsx'

const STATUS_BADGE: Record<string, string> = {
  pending:   'badge-amber',
  confirmed: 'badge-blue',
  shipped:   'badge-blue',
  delivered: 'badge-green',
  cancelled: 'badge-stone',
}

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore()
  const [data, setData]     = useState<Paginated<Order> | null>(null)
  const [page, setPage]     = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) return
    api.get('/orders', { params: { page } })
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false))
  }, [isAuthenticated, page])

  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <main className="pt-16 page-container py-24 text-center">
          <p className="text-stone-500 mb-4">Please sign in to view your orders.</p>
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
          <h1 className="section-title mb-8">My orders</h1>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="card p-6 animate-pulse h-24" />
              ))}
            </div>
          ) : !data?.data.length ? (
            <div className="py-24 text-center">
              <Package size={48} className="mx-auto text-stone-300 mb-4" />
              <p className="text-stone-500 mb-6">No orders yet.</p>
              <Link href="/shop" className="btn-primary">Start shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {data.data.map((order) => (
                <Link key={order.id} href={`/orders/${order.id}`}
                  className="card p-6 flex items-center justify-between hover:shadow-md transition-shadow group">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-medium text-stone-900">#{order.order_number}</span>
                      <span className={STATUS_BADGE[order.status] ?? 'badge-stone'}>{order.status}</span>
                    </div>
                    <p className="text-sm text-stone-500">
                      {order.items?.length ?? 0} item(s) · {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-stone-900">EGP {order.total?.toLocaleString()}</p>
                    <p className="text-xs text-brand-700 group-hover:underline mt-1">View details →</p>
                  </div>
                </Link>
              ))}

              {data.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="btn-outline py-2 px-4 text-sm disabled:opacity-40">← Prev</button>
                  <span className="text-sm text-stone-500">Page {page} of {data.last_page}</span>
                  <button disabled={page === data.last_page} onClick={() => setPage(p => p+1)} className="btn-outline py-2 px-4 text-sm disabled:opacity-40">Next →</button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
