'use client'
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, RotateCcw, Search } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import type { Product, Paginated } from '@/types'

export default function AdminProductsPage() {
  const [data,    setData]    = useState<Paginated<Product> | null>(null)
  const [search,  setSearch]  = useState('')
  const [page,    setPage]    = useState(1)
  const [loading, setLoading] = useState(true)
  const [deleting,setDeleting]= useState<number|null>(null)

  const load = () => {
    setLoading(true)
    api.get('/admin/products', { params: { search: search||undefined, page } })
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search, page])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this product?')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/products/${id}`)
      toast.success('Product deleted.')
      load()
    } catch { toast.error('Could not delete.') }
    finally { setDeleting(null) }
  }

  const handleRestore = async (id: number) => {
    try {
      await api.post(`/admin/products/${id}/restore`)
      toast.success('Product restored.')
      load()
    } catch { toast.error('Could not restore.') }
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-2xl text-stone-900">Products</h1>
          <Link href="/admin/products/new" className="btn-primary gap-2 text-sm"><Plus size={15}/>Add product</Link>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"/>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}
            placeholder="Search products…" className="input-field pl-8 py-2 text-sm"/>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['Product','Category','Price','Stock','Status',''].map(h=>(
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-stone-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                [...Array(5)].map((_,i)=>(
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-stone-100 rounded animate-pulse"/></td></tr>
                ))
              ) : data?.data.map(p=>(
                <tr key={p.id} className={`hover:bg-stone-50 transition-colors ${(p as any).deleted_at ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 relative bg-stone-100 rounded-sm flex-shrink-0 overflow-hidden">
                        {p.images?.[0] && <Image src={p.images[0]} alt={p.name} fill className="object-cover"/>}
                      </div>
                      <div>
                        <p className="font-medium text-stone-900 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-stone-400">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{p.category}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">EGP {p.current_price?.toLocaleString()}</p>
                    {p.discount_percentage > 0 && <p className="text-xs text-stone-400 line-through">EGP {p.price?.toLocaleString()}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${p.stock > 10 ? 'badge-green' : p.stock > 0 ? 'badge-amber' : 'badge-red'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${p.is_active ? 'badge-green' : 'badge-stone'}`}>{p.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      {(p as any).deleted_at ? (
                        <button onClick={()=>handleRestore(p.id)} className="p-1.5 text-stone-400 hover:text-emerald-600 transition-colors">
                          <RotateCcw size={14}/>
                        </button>
                      ) : (
                        <>
                          <Link href={`/admin/products/${p.id}/edit`} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors"><Pencil size={14}/></Link>
                          <button onClick={()=>handleDelete(p.id)} disabled={deleting===p.id} className="p-1.5 text-stone-400 hover:text-red-600 transition-colors disabled:opacity-40"><Trash2 size={14}/></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && !data?.data.length && (
            <div className="py-16 text-center text-stone-400 text-sm">No products found.</div>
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
