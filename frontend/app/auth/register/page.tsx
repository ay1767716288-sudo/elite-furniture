'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const schema = z.object({
  name:                  z.string().min(2, 'Name must be at least 2 characters'),
  email:                 z.string().email('Valid email required'),
  password:              z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/,       'Must include uppercase letter')
    .regex(/[a-z]/,       'Must include lowercase letter')
    .regex(/\d/,          'Must include a number')
    .regex(/[@$!%*?&]/,   'Must include a special character (@$!%*?&)'),
  password_confirmation: z.string(),
}).refine(d => d.password === d.password_confirmation, {
  message: 'Passwords do not match',
  path: ['password_confirmation'],
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router              = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const { data: res } = await api.post('/auth/register', data)
      toast.success('Account created! Check your email for the verification code.')
      router.push(`/auth/verify-otp?email=${encodeURIComponent(data.email)}`)
    } catch (e: any) {
      const errors = e?.response?.data?.errors
      if (errors) {
        Object.values(errors).flat().forEach((m: any) => toast.error(m))
      } else {
        toast.error(e?.response?.data?.message ?? 'Registration failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="block font-serif text-2xl text-stone-900 text-center mb-8">
          ELITE<span className="text-brand-600">|</span>FURNITURE
        </Link>

        <div className="card p-8">
          <h1 className="font-serif text-2xl text-stone-900 mb-1">Create account</h1>
          <p className="text-sm text-stone-500 mb-6">Join Elite Furniture</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {[
              { id: 'name',  label: 'Full name',  type: 'text',  placeholder: 'Ahmed Mohamed' },
              { id: 'email', label: 'Email',       type: 'email', placeholder: 'you@email.com' },
            ].map(({ id, label, type, placeholder }) => (
              <div key={id}>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
                <input {...register(id as keyof FormData)} type={type} placeholder={placeholder} className="input-field" />
                {errors[id as keyof FormData] && (
                  <p className="text-red-500 text-xs mt-1">{errors[id as keyof FormData]?.message}</p>
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'}
                  placeholder="Min 8 chars, uppercase, number, symbol" className="input-field pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Confirm password</label>
              <input {...register('password_confirmation')} type="password" placeholder="••••••••" className="input-field" />
              {errors.password_confirmation && (
                <p className="text-red-500 text-xs mt-1">{errors.password_confirmation.message}</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-stone-500 mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-brand-700 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
