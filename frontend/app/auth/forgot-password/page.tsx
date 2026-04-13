'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const router         = useRouter()
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      toast.success('If this email exists, a reset code has been sent.')
      router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}&type=password_reset`)
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Something went wrong.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="block font-serif text-2xl text-stone-900 text-center mb-8">
          ELITE<span className="text-brand-600">|</span>FURNITURE
        </Link>
        <div className="card p-8">
          <h1 className="font-serif text-2xl text-stone-900 mb-1">Forgot password</h1>
          <p className="text-sm text-stone-500 mb-6">Enter your email and we'll send a reset code.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email address</label>
              <input value={email} onChange={e => setEmail(e.target.value)}
                type="email" placeholder="you@email.com" className="input-field" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending…' : 'Send reset code'}
            </button>
          </form>
          <p className="text-center text-sm text-stone-500 mt-6">
            <Link href="/auth/login" className="text-brand-700 hover:underline">← Back to sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
