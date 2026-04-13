'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProductCard from '@/components/shop/ProductCard'
import type { Product, Paginated } from '@/types'
import api from '@/lib/api'

const CATEGORIES = ['Living Room', 'Bedroom', 'Dining Room', 'Office', 'Outdoor']
const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'price:asc',       label: 'Price: low to high' },
  { value: 'price:desc',      label: 'Price: high to low' },
  { value: 'name:asc',        label: 'Name A–Z' },
]

export default function ShopPage() {
  const searchParams = useSearchParams()
  const router       = useRouter()

  const [data,       setData]       = useState<Paginated<Product> | null>(null)
  const [loading,    setLoading]    = useState(true)
  const [sidebarOpen,setSidebar]    = useState(false)

  // Filters
  const [search,   setSearch]   = useState(searchParams.get('search')   ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? '')
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') ?? '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') ?? '')
  const [sort,     setSort]     = useState('created_at:desc')
  const [page,     setPage]     = useState(1)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const [sortField, sortDir] = sort.split(':')
    try {
      const { data } = await api.get('/products', {
        params: {
          search:    search   || undefined,
          category:  category || undefined,
          min_price: minPrice || undefined,
          max_price: maxPrice || undefined,
          sort:      sortField,
          dir:       sortDir,
          page,
          per_page:  12,
        },
      })
      setData(data)
    } finally {
      setLoading(false)
    }
  }, [search, category, minPrice, maxPrice, sort, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const clearFilters = () => {
    setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice(''); setPage(1)
  }

  const hasFilters = search || category || minPrice || maxPrice

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-stone-100">
          <div className="page-container py-10">
            <h1 className="section-title mb-1">All furniture</h1>
            <p className="text-stone-500 text-sm">
              {data ? `${data.total} pieces` : '…'}
            </p>
          </div>
        </div>

        <div className="page-container py-10">
          <div className="flex gap-8">

            {/* ── Sidebar ─────────────────────────────── */}
            <aside className={`
              ${sidebarOpen ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'}
              lg:static lg:block lg:w-56 lg:flex-shrink-0
            `}>
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <span className="font-medium">Filters</span>
                <button onClick={() => setSidebar(false)}><X size={20} /></button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-2 block">Search</label>
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                    placeholder="Search products…"
                    className="input-field pl-8 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-2 block">Category</label>
                <div className="space-y-1.5">
                  <button
                    onClick={() => { setCategory(''); setPage(1) }}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${!category ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
                  >
                    All rooms
                  </button>
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setCategory(c); setPage(1) }}
                      className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${category === c ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <label className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-2 block">Price (EGP)</label>
                <div className="flex gap-2">
                  <input value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1) }}
                    placeholder="Min" className="input-field py-2 text-sm" type="number" min="0" />
                  <input value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1) }}
                    placeholder="Max" className="input-field py-2 text-sm" type="number" min="0" />
                </div>
              </div>

              {hasFilters && (
                <button onClick={clearFilters} className="text-sm text-brand-700 hover:text-brand-900 flex items-center gap-1">
                  <X size={13} /> Clear filters
                </button>
              )}
            </aside>

            {/* ── Products Grid ────────────────────────── */}
            <div className="flex-1 min-w-0">
              {/* Toolbar */}
              <div className="flex items-center justify-between mb-6 gap-4">
                <button onClick={() => setSidebar(true)} className="lg:hidden btn-outline py-2 px-4 text-sm flex items-center gap-2">
                  <SlidersHorizontal size={15} /> Filters
                </button>
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1) }}
                  className="input-field py-2 text-sm w-auto ml-auto"
                >
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className="card overflow-hidden animate-pulse">
                      <div className="aspect-[4/3] bg-stone-200" />
                      <div className="p-4 space-y-2">
                        <div className="h-3 bg-stone-200 rounded w-1/3" />
                        <div className="h-4 bg-stone-200 rounded w-3/4" />
                        <div className="h-4 bg-stone-200 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : data?.data.length === 0 ? (
                <div className="py-24 text-center text-stone-400">
                  <p className="text-lg mb-2">No products found</p>
                  <button onClick={clearFilters} className="text-sm text-brand-700 hover:underline">Clear filters</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {data?.data.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              )}

              {/* Pagination */}
              {data && data.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                    className="btn-outline py-2 px-4 text-sm disabled:opacity-40">← Prev</button>
                  <span className="text-sm text-stone-500">Page {page} of {data.last_page}</span>
                  <button disabled={page === data.last_page} onClick={() => setPage(p => p + 1)}
                    className="btn-outline py-2 px-4 text-sm disabled:opacity-40">Next →</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
