'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function VerifyOtpPage() {
  const router       = useRouter()
  const params       = useSearchParams()
  const email        = params.get('email') ?? ''
  const type         = params.get('type')  ?? 'email_verification'
  const [otp,  setOtp]       = useState(['','','','','',''])
  const [loading, setLoading] = useState(false)
  const [resending, setResend]= useState(false)
  const inputs = useRef<(HTMLInputElement|null)[]>([])

  const handleChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[i] = val
    setOtp(next)
    if (val && i < 5) inputs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  const handleSubmit = async () => {
    const code = otp.join('')
    if (code.length < 6) { toast.error('Enter the 6-digit code.'); return }
    setLoading(true)
    try {
      await api.post('/auth/verify-otp', { email, code, type })
      toast.success('Verified successfully!')
      router.push(type === 'password_reset'
        ? `/auth/reset-password?email=${encodeURIComponent(email)}&code=${code}`
        : '/auth/login')
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Invalid code.')
    } finally { setLoading(false) }
  }

  const handleResend = async () => {
    setResend(true)
    try {
      await api.post('/auth/resend-otp', { email, type })
      toast.success('New code sent!')
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Try again later.')
    } finally { setResend(false) }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="block font-serif text-2xl text-stone-900 text-center mb-8">
          ELITE<span className="text-brand-600">|</span>FURNITURE
        </Link>
        <div className="card p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-4 text-2xl">✉️</div>
          <h1 className="font-serif text-2xl text-stone-900 mb-2">Check your email</h1>
          <p className="text-sm text-stone-500 mb-1">We sent a 6-digit code to</p>
          <p className="text-sm font-medium text-stone-900 mb-8">{email}</p>

          <div className="flex justify-center gap-2 mb-8">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => { inputs.current[i] = el }}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                maxLength={1}
                className="w-12 h-12 text-center text-xl font-medium border border-stone-200 rounded-sm focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600 bg-white"
              />
            ))}
          </div>

          <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full mb-4">
            {loading ? 'Verifying…' : 'Verify code'}
          </button>

          <p className="text-sm text-stone-500">
            Didn't receive it?{' '}
            <button onClick={handleResend} disabled={resending} className="text-brand-700 hover:underline font-medium">
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          </p>
          <p className="text-xs text-stone-400 mt-2">Code expires in 10 minutes</p>
        </div>
      </div>
    </div>
  )
}
