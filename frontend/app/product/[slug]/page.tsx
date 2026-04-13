'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { Star, ShoppingCart, Heart, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import type { Product } from '@/types'
import api from '@/lib/api'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

export default function ProductPage() {
  const { slug }                      = useParams<{ slug: string }>()
  const [product,   setProduct]       = useState<Product | null>(null)
  const [loading,   setLoading]       = useState(true)
  const [qty,       setQty]           = useState(1)
  const [imgIndex,  setImgIndex]      = useState(0)
  const [adding,    setAdding]        = useState(false)
  const [wishlisted,setWishlisted]    = useState(false)
  const { addItem }                   = useCartStore()
  const { isAuthenticated }           = useAuthStore()

  useEffect(() => {
    api.get(`/products/${slug}`)
      .then(({ data }) => setProduct(data.product))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in first.'); return }
    setAdding(true)
    try {
      await addItem(product!.id, qty)
      toast.success('Added to cart!')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Could not add to cart.')
    } finally {
      setAdding(false)
    }
  }

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please sign in first.'); return }
    const { data } = await api.post('/wishlist/toggle', { product_id: product!.id })
    setWishlisted(data.in_wishlist)
    toast.success(data.action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist.')
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="pt-16 page-container py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="aspect-square bg-stone-200 rounded-sm" />
            <div className="space-y-4">
              <div className="h-6 bg-stone-200 rounded w-1/3" />
              <div className="h-10 bg-stone-200 rounded w-3/4" />
              <div className="h-8 bg-stone-200 rounded w-1/4" />
              <div className="h-24 bg-stone-200 rounded" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <main className="pt-16 page-container py-24 text-center">
          <p className="text-stone-500 mb-4">Product not found.</p>
          <Link href="/shop" className="btn-primary">Back to shop</Link>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <div className="page-container py-10">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-stone-500 mb-8">
            <Link href="/shop" className="hover:text-stone-900 flex items-center gap-1">
              <ChevronLeft size={14} /> Shop
            </Link>
            <span>/</span>
            <span className="text-stone-400">{product.category}</span>
            <span>/</span>
            <span className="text-stone-900">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Images */}
            <div>
              <div className="product-img-wrap aspect-square bg-stone-100 rounded-sm mb-3 relative overflow-hidden">
                {product.images?.[imgIndex] && (
                  <Image
                    src={product.images[imgIndex]}
                    alt={product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                )}
                {product.discount_percentage > 0 && (
                  <span className="absolute top-4 left-4 badge bg-brand-800 text-white">
                    −{product.discount_percentage}%
                  </span>
                )}
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIndex(i)}
                      className={clsx(
                        'w-16 h-16 relative rounded-sm overflow-hidden border-2 transition-colors',
                        i === imgIndex ? 'border-brand-700' : 'border-transparent hover:border-stone-300'
                      )}
                    >
                      <Image src={img} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-brand-600 mb-2">{product.category}</p>
              <h1 className="font-serif text-3xl md:text-4xl text-stone-900 mb-4">{product.name}</h1>

              {/* Rating */}
              {product.average_rating > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} size={15}
                        className={s <= Math.round(product.average_rating) ? 'fill-amber-400 stroke-amber-400' : 'stroke-stone-300'} />
                    ))}
                  </div>
                  <span className="text-sm text-stone-500">{product.average_rating} / 5</span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-medium text-stone-900">
                  EGP {product.current_price.toLocaleString()}
                </span>
                {product.discount_percentage > 0 && (
                  <span className="text-xl text-stone-400 line-through">
                    EGP {product.price.toLocaleString()}
                  </span>
                )}
              </div>

              <p className="text-stone-600 leading-relaxed mb-8">{product.description}</p>

              {/* Stock */}
              <p className={clsx('text-sm mb-6', product.stock > 5 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-600' : 'text-red-500')}>
                {product.stock > 5 ? `In stock (${product.stock} available)` : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of stock'}
              </p>

              {/* Quantity + Actions */}
              {product.stock > 0 && (
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <div className="flex items-center border border-stone-200 rounded-sm">
                    <button onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="px-3 py-2.5 text-stone-600 hover:bg-stone-50 text-lg leading-none">−</button>
                    <span className="px-4 py-2.5 text-sm font-medium border-x border-stone-200 min-w-[40px] text-center">{qty}</span>
                    <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                      className="px-3 py-2.5 text-stone-600 hover:bg-stone-50 text-lg leading-none">+</button>
                  </div>

                  <button onClick={handleAddToCart} disabled={adding}
                    className="btn-primary flex-1 min-w-[160px] gap-2">
                    <ShoppingCart size={16} />
                    {adding ? 'Adding…' : 'Add to cart'}
                  </button>

                  <button onClick={handleWishlist}
                    className={clsx('p-3 border rounded-sm transition-colors',
                      wishlisted ? 'border-red-300 text-red-500 bg-red-50' : 'border-stone-200 text-stone-500 hover:border-stone-400'
                    )}>
                    <Heart size={18} className={wishlisted ? 'fill-red-500' : ''} />
                  </button>
                </div>
              )}

              {/* Info badges */}
              <div className="space-y-2 pt-6 border-t border-stone-100">
                {[
                  ['💳', 'Cash on delivery — pay when it arrives'],
                  ['📦', 'Free shipping on orders above EGP 500'],
                  ['🔐', 'Secure checkout — OTP verified accounts'],
                ].map(([icon, text]) => (
                  <div key={text} className="flex items-center gap-3 text-sm text-stone-500">
                    <span>{icon}</span><span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
