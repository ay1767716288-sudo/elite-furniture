'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'
import { clsx } from 'clsx'
import type { Product } from '@/types'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const [wishlisted, setWishlisted]   = useState(false)
  const [addingCart, setAddingCart]   = useState(false)
  const { addItem }                   = useCartStore()
  const { isAuthenticated }           = useAuthStore()

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please sign in to add items to cart.'); return }
    setAddingCart(true)
    try {
      await addItem(product.id, 1)
      toast.success('Added to cart!')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Could not add to cart.')
    } finally {
      setAddingCart(false)
    }
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please sign in first.'); return }
    try {
      const { data } = await api.post('/wishlist/toggle', { product_id: product.id })
      setWishlisted(data.in_wishlist)
      toast.success(data.action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist.')
    } catch {
      toast.error('Something went wrong.')
    }
  }

  const price    = product.current_price
  const original = product.price
  const discount = product.discount_percentage

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="card overflow-hidden hover:shadow-md transition-shadow duration-300">

        {/* Image */}
        <div className="product-img-wrap relative aspect-[4/3] bg-stone-100">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
              className="object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-300">
              <ShoppingCart size={40} />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="badge bg-brand-800 text-white text-[11px]">−{discount}%</span>
            )}
            {product.stock <= 5 && product.stock > 0 && (
              <span className="badge bg-amber-600 text-white text-[11px]">Only {product.stock} left</span>
            )}
            {product.stock === 0 && (
              <span className="badge bg-stone-700 text-white text-[11px]">Out of stock</span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
          >
            <Heart
              size={16}
              className={clsx('transition-colors', wishlisted ? 'fill-red-500 stroke-red-500' : 'stroke-stone-500')}
            />
          </button>

          {/* Quick add */}
          {product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              disabled={addingCart}
              className="absolute bottom-0 inset-x-0 py-2.5 bg-brand-800/95 text-white text-xs font-medium tracking-wide
                         translate-y-full group-hover:translate-y-0 transition-transform duration-300
                         flex items-center justify-center gap-2 disabled:opacity-70"
            >
              <ShoppingCart size={14} />
              {addingCart ? 'Adding...' : 'Add to cart'}
            </button>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">{product.category}</p>
          <h3 className="font-serif text-base text-stone-900 line-clamp-1 group-hover:text-brand-700 transition-colors mb-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.average_rating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <Star size={12} className="fill-amber-400 stroke-amber-400" />
              <span className="text-xs text-stone-500">{product.average_rating}</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-base font-medium text-stone-900">
              EGP {price.toLocaleString()}
            </span>
            {discount > 0 && (
              <span className="text-sm text-stone-400 line-through">
                EGP {original.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
