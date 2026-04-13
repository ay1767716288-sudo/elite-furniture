import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 mt-24">
      <div className="page-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

          {/* Brand */}
          <div>
            <p className="font-serif text-xl text-white mb-3">
              ELITE<span className="text-brand-400">|</span>FURNITURE
            </p>
            <p className="text-sm leading-relaxed text-stone-500">
              Premium furniture marketplace — thoughtful design, honest materials, and secure shopping.
            </p>
          </div>

          {/* Explore */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-4">Explore</p>
            <ul className="space-y-2.5 text-sm">
              {[['Shop',     '/shop'],
                ['Offers',   '/offers'],
                ['About us', '/about']].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-4">Support</p>
            <ul className="space-y-2.5 text-sm">
              <li>Cash on delivery</li>
              <li><Link href="/orders" className="hover:text-white transition-colors">Track your order</Link></li>
              <li>Email verification for your security</li>
            </ul>
          </div>
        </div>

        <hr className="border-stone-800 my-10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-600">
          <p>© {new Date().getFullYear()} Elite Furniture. All rights reserved.</p>
          <p>جميع الحقوق محفوظة لـ Elite Furniture</p>
        </div>
      </div>
    </footer>
  )
}
