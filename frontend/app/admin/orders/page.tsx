'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import type { Order, Paginated } from '@/types'

const STATUS_COLORS: Record<string,string> = {
  pending:'badge-amber', confirmed:'badge-blue', shipped:'badge-blue', delivered:'badge-green', cancelled:'badge-stone'
}
const NEXT_STATUS: Record<string,string> = {
  pending:'confirmed', confirmed:'shipped', shipped:'delivered'
}

export default function AdminOrdersPage() {
  const [data,       setData]       = useState<Paginated<Order>|null>(null)
  const [page,       setPage]       = useState(1)
  const [statusFilter,setStatusFilter] = useState('')
  const [loading,    setLoading]    = useState(true)
  const [updating,   setUpdating]   = useState<number|null>(null)

  const load = () => {
    setLoading(true)
    api.get('/admin/orders', { params: { page, status: statusFilter||undefined }})
      .then(({data}) => setData(data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, statusFilter])

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id)
    try {
      await api.patch(`/admin/orders/${id}/status`, { status })
      toast.success(`Order updated to ${status}.`)
      load()
    } catch (e:any) {
      toast.error(e?.response?.data?.message ?? 'Could not update.')
    } finally { setUpdating(null) }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <aside className="fixed left-0 top-0 h-full w-56 bg-stone-900 text-stone-300 flex flex-col z-40">
        <div className="p-6 border-b border-stone-800">
          <p className="font-serif text-white text-lg">ELITE<span className="text-brand-400">|</span>ADMIN</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[{href:'/admin/dashboard',label:'Dashboard'},{href:'/admin/products',label:'Products'},{href:'/admin/orders',label:'Orders'}].map(l=>(
            <Link key={l.href} href={l.href} className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm hover:bg-stone-800 hover:text-white transition-colors">{l.label}</Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-800">
          <Link href="/" className="text-xs text-stone-500 hover:text-white transition-colors">← Back to store</Link>
        </div>
      </aside>

      <main className="ml-56 p-8">
        <h1 className="font-serif text-2xl text-stone-900 mb-6">Orders</h1>

        {/* Status filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['','pending','confirmed','shipped','delivered','cancelled'].map(s=>(
            <button key={s} onClick={()=>{setStatusFilter(s);setPage(1)}}
              className={`px-4 py-1.5 text-sm rounded-sm border transition-colors ${statusFilter===s ? 'bg-stone-900 text-white border-stone-900' : 'border-stone-200 text-stone-600 hover:border-stone-400'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['Order','Customer','Total','Status','Date','Action'].map(h=>(
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-stone-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                [...Array(5)].map((_,i)=>(
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-stone-100 rounded animate-pulse"/></td></tr>
                ))
              ) : data?.data.map(order=>(
                <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-900">#{order.order_number}</p>
                    <p className="text-xs text-stone-400">{order.items?.length ?? 0} item(s)</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-stone-900">{(order as any).user?.name}</p>
                    <p className="text-xs text-stone-400">{(order as any).user?.email}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">EGP {order.total?.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={STATUS_COLORS[order.status] ?? 'badge-stone'}>{order.status}</span>
                  </td>
                  <td className="px-4 py-3 text-stone-500 text-xs">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {NEXT_STATUS[order.status] && (
                      <button
                        onClick={()=>updateStatus(order.id, NEXT_STATUS[order.status])}
                        disabled={updating===order.id}
                        className="text-xs px-3 py-1.5 bg-stone-900 text-white rounded-sm hover:bg-stone-700 transition-colors disabled:opacity-40">
                        {updating===order.id ? '…' : `Mark ${NEXT_STATUS[order.status]}`}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !data?.data.length && (
            <div className="py-16 text-center text-stone-400 text-sm">No orders found.</div>
          )}
        </div>

        {data && data.last_page > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="btn-outline py-2 px-4 text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-stone-500">Page {page} of {data.last_page}</span>
            <button disabled={page===data.last_page} onClick={()=>setPage(p=>p+1)} className="btn-outline py-2 px-4 text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </main>
    </div>
  )
}
