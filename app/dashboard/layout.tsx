'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { LayoutDashboard, Package, CheckSquare, Gift, LogOut, User } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/donasi', label: 'Donasi Saya', icon: Package },
  { href: '/dashboard/checkin', label: 'Check-in', icon: CheckSquare },
  { href: '/dashboard/reward', label: 'Reward', icon: Gift },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, clearAuth } = useAuthStore()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!token) {
      router.replace('/auth/login')
      return
    }
    setChecked(true)
  }, [token, router])

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch { }
    clearAuth()
    router.push('/')
    toast.success('Sampai jumpa!')
  }

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="animate-pulse text-sm text-earth-400">Memuat...</div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-stone-50">
      <aside className="w-64 bg-white border-r border-earth-100 flex flex-col shadow-sm shrink-0 fixed h-full">
        {/* Logo */}
        <div className="p-6 border-b border-earth-100">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/favicon.ico" alt="Sepatu Donasi" width={32} height={32} className="rounded-lg" />
          </Link>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-earth-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50">
            <div className="h-9 w-9 rounded-xl bg-brand-100 flex items-center justify-center">
              <User className="h-4 w-4 text-brand-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-earth-900 truncate">{user?.nama}</p>
              <p className="text-xs text-earth-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all',
                pathname === href
                  ? 'bg-brand-50 text-brand-600 shadow-sm'
                  : 'text-earth-600 hover:bg-earth-50 hover:text-earth-900'
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-earth-100">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 min-h-screen overflow-auto">
        {children}
      </main>
    </div>
  )
}