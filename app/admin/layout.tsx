'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { ShoppingBag, LayoutDashboard, Package, LayoutGrid, Gift, Users, LogOut, Shield } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/admin/donasi',    label: 'Donasi',       icon: Package },
  { href: '/admin/konten',    label: 'CMS Konten',   icon: LayoutGrid },
  { href: '/admin/reward',    label: 'Reward',       icon: Gift },
  { href: '/admin/users',     label: 'Users',        icon: Users },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const { user, isLoggedIn, isAdmin, clearAuth } = useAuthStore()

  useEffect(() => {
    if (!isLoggedIn()) { router.replace('/auth/login'); return }
    if (!isAdmin())    { router.replace('/dashboard');  return }
  }, [isLoggedIn, isAdmin, router])

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch {}
    clearAuth()
    router.push('/')
    toast.success('Sampai jumpa!')
  }

  if (!isLoggedIn() || !isAdmin()) return null

  return (
    <div className="flex min-h-screen bg-stone-50">
      <aside className="w-64 bg-earth-950 flex flex-col shrink-0">
        {/* Logo */}
        <div className="p-6 border-b border-earth-800">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-brand-500 flex items-center justify-center">
              <ShoppingBag className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">
              Sepatu<span className="text-brand-400">Donasi</span>
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-earth-400">
            <Shield className="h-3 w-3 text-brand-400" />
            <span>Admin Panel</span>
          </div>
        </div>

        {/* User */}
        <div className="px-4 py-4 border-b border-earth-800">
          <div className="p-3 rounded-xl bg-earth-800">
            <p className="text-sm font-medium text-white truncate">{user?.nama}</p>
            <p className="text-xs text-earth-400 truncate">{user?.email}</p>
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
                pathname.startsWith(href)
                  ? 'bg-brand-500 text-white shadow-sm shadow-brand-900/50'
                  : 'text-earth-400 hover:bg-earth-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-earth-800">
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-earth-400 hover:bg-earth-800 hover:text-red-400 transition-colors">
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
