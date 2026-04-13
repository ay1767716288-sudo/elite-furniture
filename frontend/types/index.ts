// ── Auth ───────────────────────────────────────────────────
export interface User {
  id: number
  name: string
  email: string
  role: 'user' | 'admin'
  email_verified: boolean
  created_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: User
}

// ── Product ────────────────────────────────────────────────
export interface Product {
  id: number
  name: string
  slug: string
  description: string
  price: number
  sale_price: number | null
  current_price: number
  discount_percentage: number
  stock: number
  category: string
  images: string[]
  is_featured: boolean
  is_active: boolean
  average_rating: number
  created_at: string
}

// ── Cart ───────────────────────────────────────────────────
export interface CartItem {
  id: number
  product_id: number
  quantity: number
  product: Product
  total: number
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  shipping_cost: number
  total: number
  count: number
}

// ── Order ──────────────────────────────────────────────────
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  id: number
  product_id: number
  product_name: string
  product_image: string | null
  quantity: number
  unit_price: number
  total_price: number
}

export interface ShippingAddress {
  name: string
  phone: string
  address: string
  city: string
}

export interface Order {
  id: number
  order_number: string
  status: OrderStatus
  subtotal: number
  shipping_cost: number
  total: number
  shipping_address: ShippingAddress
  notes: string | null
  items: OrderItem[]
  created_at: string
}

// ── Review ─────────────────────────────────────────────────
export interface Review {
  id: number
  user_id: number
  product_id: number
  rating: number
  comment: string | null
  is_approved: boolean
  user: { id: number; name: string }
  created_at: string
}

// ── Analytics ──────────────────────────────────────────────
export interface DashboardStats {
  total_users: number
  total_visitors: number
  total_orders: number
  total_revenue: number
  conversion_rate: number
  revenue_growth: number
  pending_orders: number
  low_stock_products: number
}

export interface RevenuePoint {
  period: string
  revenue: number
  orders: number
}

export interface TopProduct {
  product_id: number
  product_name: string
  total_sold: number
  total_revenue: number
}

// ── Pagination ─────────────────────────────────────────────
export interface Paginated<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}
