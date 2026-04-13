import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title:       'Elite Furniture — Premium Home & Living',
  description: 'Spaces that feel intentional, warm, and unmistakably yours. Browse living, dining, and bedroom collections.',
  keywords:    'furniture, home decor, living room, bedroom, dining room, Egypt',
  openGraph: {
    title:       'Elite Furniture',
    description: 'Premium furniture marketplace',
    type:        'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-stone-50 text-stone-900 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'var(--font-inter)', fontSize: '14px' },
            success: { iconTheme: { primary: '#7c503f', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  )
}
