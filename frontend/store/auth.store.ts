import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import api, { clearAuth, setAuth } from '@/lib/api'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login:           (email: string, password: string) => Promise<void>
  logout:          () => Promise<void>
  setUser:         (user: User) => void
  fetchMe:         () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user:            null,
      isLoading:       false,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const { data } = await api.post('/auth/login', { email, password })
          setAuth(data.access_token, data.refresh_token)
          set({ user: data.user, isAuthenticated: true })
        } finally {
          set({ isLoading: false })
        }
      },

      logout: async () => {
        try {
          const { default: Cookies } = await import('js-cookie')
          const refreshToken = Cookies.get('refresh_token')
          await api.post('/auth/logout', { refresh_token: refreshToken })
        } catch {}
        clearAuth()
        set({ user: null, isAuthenticated: false })
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me')
          set({ user: data.user, isAuthenticated: true })
        } catch {
          set({ user: null, isAuthenticated: false })
          clearAuth()
        }
      },
    }),
    {
      name: 'auth-store',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    }
  )
)
