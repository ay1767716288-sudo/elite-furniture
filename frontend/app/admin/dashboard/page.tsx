'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, ShoppingBag, TrendingUp, Package, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/auth.store'
import api from '@/lib/api'
import type { DashboardStats, RevenuePoint, TopProduct } from '@/types'

const COLORS = ['#7c503f','#b88e72','#ceb49a','#e3d4c0','#95624a']

export default function AdminDashboard() {
  const router              = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [stats,     setStats]     = useState<DashboardStats | null>(null)
  const [revenue,   setRevenue]   = useState<RevenuePoint[]>([])
  const [topProds,  setTopProds]  = useState<TopProduct[]>([])
  const [categories,setCats]      = useState<{category:string;count:number}[]>([])
  const [period,    setPeriod]    = useState<'daily'|'weekly'|'monthly'>('monthly')
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.replace('/')
      return
    }
    Promise.all([
      api.get('/admin/stats'),
      api.get(`/admin/stats/revenue?period=${period}`),
      api.get('/admin/stats/top-products'),
      api.get('/admin/stats/categories'),
    ]).then(([s, r, t, c]) => {
      setStats(s.data)
      setRevenue(r.data)
      setTopProds(t.data)
      setCats(c.data)
    }).finally(() => setLoading(false))
  }, [isAuthenticated, period])

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-stone-400 text-sm">Loading dashboard…</div>
      </div>
    )
  }

  const statCards = [
    { label: 'Total Users',    value: stats?.total_users ?? 0,       icon: Users,       color: 'text-blue-600',  bg: 'bg-blue-50' },
    { label: 'Total Orders',   value: stats?.total_orders ?? 0,      icon: ShoppingBag, color: 'text-brand-700', bg: 'bg-brand-50' },
    { label: 'Revenue (EGP)',  value: `${(stats?.total_revenue ?? 0).toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Conversion Rate',value: `${stats?.conversion_rate ?? 0}%`, icon: Package, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-56 bg-stone-900 text-stone-300 flex flex-col z-40">
        <div className="p-6 border-b border-stone-800">
          <p className="font-serif text-white text-lg">ELITE<span className="text-brand-400">|</span>ADMIN</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: '/admin/dashboard', label: 'Dashboard' },
            { href: '/admin/products',  label: 'Products' },
            { href: '/admin/orders',    label: 'Orders' },
          ].map(l => (
            <Link key={l.href} href={l.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm hover:bg-stone-800 hover:text-white transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-800">
          <Link href="/" className="text-xs text-stone-500 hover:text-white transition-colors">← Back to store</Link>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-56 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-2xl text-stone-900">Dashboard</h1>
            <p className="text-sm text-stone-500 mt-1">Welcome back, {user?.name}</p>
          </div>
          {(stats?.pending_orders ?? 0) > 0 && (
            <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-sm border border-amber-200">
              <AlertTriangle size={14} />
              {stats?.pending_orders} pending orders
            </div>
          )}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-sm ${s.bg} flex items-center justify-center flex-shrink-0`}>
                <s.icon size={18} className={s.color} />
              </div>
              <div>
                <p className="text-2xl font-semibold text-stone-900">{s.value}</p>
                <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">

          {/* Revenue Chart */}
          <div className="xl:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-lg text-stone-900">Revenue over time</h2>
              <div className="flex gap-1">
                {(['daily','weekly','monthly'] as const).map(p => (
                  <button key={p} onClick={() => setPeriod(p)}
                    className={`px-3 py-1 text-xs rounded-sm transition-colors ${period===p ? 'bg-stone-900 text-white' : 'text-stone-500 hover:bg-stone-100'}`}>
                    {p.charAt(0).toUpperCase()+p.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenue}>
                <XAxis dataKey="period" tick={{ fontSize:11, fill:'#78716c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize:11, fill:'#78716c' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v:any) => [`EGP ${Number(v).toLocaleString()}`, 'Revenue']}
                  contentStyle={{ fontSize:12, border:'1px solid #e7e5e4', borderRadius:4 }} />
                <Line type="monotone" dataKey="revenue" stroke="#7c503f" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category Pie */}
          <div className="card p-6">
            <h2 className="font-serif text-lg text-stone-900 mb-6">Categories</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categories} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category }) => category}>
                  {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize:12, border:'1px solid #e7e5e4', borderRadius:4 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Bar */}
        <div className="card p-6">
          <h2 className="font-serif text-lg text-stone-900 mb-6">Top selling products</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topProds.slice(0,8)} layout="vertical">
              <XAxis type="number" tick={{ fontSize:11, fill:'#78716c' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="product_name" width={160} tick={{ fontSize:11, fill:'#78716c' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v:any) => [v, 'Units sold']}
                contentStyle={{ fontSize:12, border:'1px solid #e7e5e4', borderRadius:4 }} />
              <Bar dataKey="total_sold" fill="#7c503f" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  )
}
