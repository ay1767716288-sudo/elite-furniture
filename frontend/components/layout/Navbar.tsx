'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Heart, User, Menu, X, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/auth.store'
import { useCartStore } from '@/store/cart.store'
import { clsx } from 'clsx'

export default function Navbar() {
  const pathname            = usePathname()
  const [menuOpen, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const { itemCount, fetchCart } = useCartStore()

  useEffect(() => {
    if (isAuthenticated) fetchCart()
  }, [isAuthenticated])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { href: '/shop',   label: 'Shop' },
    { href: '/offers', label: 'Offers' },
    { href: '/about',  label: 'About' },
  ]

  return (
    <header className={clsx(
      'fixed top-0 inset-x-0 z-50 transition-all duration-300',
      scrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm' : 'bg-white'
    )}>
      <nav className="page-container">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="font-serif text-xl text-stone-900 tracking-wide hover:text-brand-700 transition-colors">
            ELITE<span className="text-brand-600">|</span>FURNITURE
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  'text-sm tracking-wide transition-colors duration-150',
                  pathname.startsWith(l.href)
                    ? 'text-brand-700 font-medium'
                    : 'text-stone-600 hover:text-stone-900'
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Wishlist */}
            <Link href="/wishlist" className="btn-ghost p-2 relative">
              <Heart size={20} />
            </Link>

            {/* Cart */}
            <Link href="/cart" className="btn-ghost p-2 relative">
              <ShoppingCart size={20} />
              {itemCount() > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {itemCount() > 9 ? '9+' : itemCount()}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className="btn-ghost p-2 flex items-center gap-1.5 text-sm">
                  <User size={20} />
                  <span className="hidden sm:inline max-w-24 truncate">{user?.name?.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-stone-100 rounded-sm shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                  {user?.role === 'admin' && (
                    <Link href="/admin/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">
                      Dashboard
                    </Link>
                  )}
                  <Link href="/orders"  className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">My Orders</Link>
                  <Link href="/account" className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">Account</Link>
                  <hr className="border-stone-100" />
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 text-left"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/auth/login" className="hidden sm:inline-flex btn-outline py-2 px-4 text-sm ml-2">
                Sign in
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMenu(!menuOpen)} className="btn-ghost p-2 md:hidden ml-1">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-stone-100 py-4 space-y-1 animate-slide-down">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenu(false)}
                className="block px-2 py-2.5 text-sm text-stone-700 hover:text-brand-700 hover:bg-stone-50 rounded-sm"
              >
                {l.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <Link href="/auth/login" onClick={() => setMenu(false)} className="block px-2 py-2.5 text-sm font-medium text-brand-700">
                Sign in
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
