import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import FeaturedProducts from '@/components/shop/FeaturedProducts'

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="pt-16">

        {/* ── Hero ───────────────────────────────────────── */}
        <section className="relative min-h-[90vh] flex items-center bg-stone-50 overflow-hidden">
          {/* Background texture */}
          <div className="absolute inset-0 bg-gradient-to-br from-stone-100 via-stone-50 to-amber-50/30 pointer-events-none" />

          <div className="page-container relative z-10 py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-600 mb-6">
                Premium Home & Living
              </p>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-stone-900 leading-[1.1] mb-6">
                Spaces that feel intentional, warm, and unmistakably yours.
              </h1>
              <p className="text-stone-500 text-lg leading-relaxed mb-10 max-w-xl">
                Browse living, dining, and bedroom collections with enterprise-grade security,
                OTP-verified accounts, and cash-on-delivery convenience.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/shop"   className="btn-primary px-8 py-3.5">Shop collection</Link>
                <Link href="/offers" className="btn-outline px-8 py-3.5">View offers</Link>
              </div>
            </div>
          </div>

          {/* Decorative element */}
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-stone-200/40 to-transparent hidden lg:block pointer-events-none" />
        </section>

        {/* ── Featured Products ───────────────────────── */}
        <section className="py-24 bg-white">
          <div className="page-container">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-brand-600 mb-3">Curated Selection</p>
                <h2 className="section-title">Featured pieces</h2>
                <p className="text-stone-500 mt-2">Hand-picked for form, comfort, and longevity.</p>
              </div>
              <Link href="/shop" className="hidden sm:inline-flex btn-ghost text-sm gap-1">
                Full catalog →
              </Link>
            </div>
            <FeaturedProducts />
          </div>
        </section>

        {/* ── Categories ──────────────────────────────── */}
        <section className="py-24 bg-stone-50">
          <div className="page-container">
            <p className="text-xs font-medium uppercase tracking-widest text-brand-600 mb-3">Browse by Room</p>
            <h2 className="section-title mb-12">Shop by category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Living Room', emoji: '🛋️', href: '/shop?category=Living+Room' },
                { label: 'Bedroom',     emoji: '🛏️', href: '/shop?category=Bedroom' },
                { label: 'Dining Room', emoji: '🍽️', href: '/shop?category=Dining+Room' },
                { label: 'Outdoor',     emoji: '🌿', href: '/shop?category=Outdoor' },
              ].map((cat) => (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="group flex flex-col items-center justify-center gap-3 p-8 bg-white border border-stone-100 rounded-sm hover:border-brand-300 hover:shadow-md transition-all duration-300"
                >
                  <span className="text-3xl">{cat.emoji}</span>
                  <span className="text-sm font-medium text-stone-700 group-hover:text-brand-700 transition-colors">
                    {cat.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Trust Badges ────────────────────────────── */}
        <section className="py-16 bg-white border-y border-stone-100">
          <div className="page-container">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              {[
                { title: 'Cash on Delivery',       desc: 'Pay when your order arrives',       icon: '💳' },
                { title: 'Secure Accounts',         desc: 'OTP-verified, JWT-protected',       icon: '🔐' },
                { title: 'Premium Quality',         desc: 'Solid materials, honest pricing',   icon: '✦' },
              ].map((b) => (
                <div key={b.title} className="flex flex-col items-center gap-3">
                  <span className="text-2xl">{b.icon}</span>
                  <p className="font-medium text-stone-900">{b.title}</p>
                  <p className="text-sm text-stone-500">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
