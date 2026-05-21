// store/auth.ts — Zustand store untuk autentikasi

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthStore {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  clearAuth: () => void
  isAdmin: () => boolean
  isLoggedIn: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      user:  null,

      setAuth: (token, user) => {
        localStorage.setItem('auth_token', token)
        set({ token, user })
      },

      clearAuth: () => {
        localStorage.removeItem('auth_token')
        set({ token: null, user: null })
      },

      isAdmin:    () => get().user?.role === 'admin',
      isLoggedIn: () => !!get().token,
    }),
    {
      name: 'auth_user',
      // Hanya persist user object (token ada di localStorage terpisah)
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)
