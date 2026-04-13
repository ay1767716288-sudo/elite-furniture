'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ResetPasswordPage() {
  const router   = useRouter()
  const params   = useSearchParams()
  const email    = params.get('email') ?? ''
  const code     = params.get('code')  ?? ''
  const [password,  setPassword]  = useState('')
  const [confirm,   setConfirm]   = useState('')
  const [showPw,    setShowPw]    = useState(false)
  const [loading,   setLoading]   = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) { toast.error('Passwords do not match.'); return }
    if (password.length < 8)  { toast.error('Password too short.'); return }
    setLoading(true)
    try {
      await api.post('/auth/reset-password', {
        email, code,
        password,
        password_confirmation: confirm,
      })
      toast.success('Password reset! Please sign in.')
      router.push('/auth/login')
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Reset failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="block font-serif text-2xl text-stone-900 text-center mb-8">
          ELITE<span className="text-brand-600">|</span>FURNITURE
        </Link>
        <div className="card p-8">
          <h1 className="font-serif text-2xl text-stone-900 mb-1">New password</h1>
          <p className="text-sm text-stone-500 mb-6">Choose a strong new password.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">New password</label>
              <div className="relative">
                <input value={password} onChange={e => setPassword(e.target.value)}
                  type={showPw ? 'text' : 'password'} placeholder="Min 8 chars, uppercase, number, symbol"
                  className="input-field pr-10" required />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Confirm password</label>
              <input value={confirm} onChange={e => setConfirm(e.target.value)}
                type="password" placeholder="••••••••" className="input-field" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Resetting…' : 'Reset password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
