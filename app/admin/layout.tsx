'use client'
// layout di folder admin
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  LayoutDashboard, Package,
  LayoutGrid, Gift, Users, LogOut, Shield, BookOpen, ExternalLink
} from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/donasi', label: 'Donasi', icon: Package },
  { href: '/admin/konten', label: 'CMS Konten', icon: LayoutGrid },
  { href: '/admin/artikel', label: 'Artikel', icon: BookOpen },
  { href: '/admin/reward', label: 'Reward', icon: Gift },
  { href: '/admin/users', label: 'Users', icon: Users },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, clearAuth } = useAuthStore()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    // Tunggu store hydrate dulu baru cek role
    if (!token) {
      router.replace('/auth/login')
      return
    }
    if (user?.role !== 'admin') {
      router.replace('/dashboard')
      return
    }
    setChecked(true)
  }, [token, user, router])

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch { }
    clearAuth()
    router.push('/')
    toast.success('Sampai jumpa!')
  }

  // Jangan render apapun sampai guard selesai
  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-brand-500 flex items-center justify-center animate-pulse">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <p className="text-sm text-earth-500">Memverifikasi akses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Sidebar */}
      <aside className="w-64 bg-earth-950 flex flex-col shrink-0 fixed h-full z-40">
        {/* Logo */}
        <div className="p-6 border-b border-earth-800">
          <div className="flex items-center gap-2">
            <Image src="/favicon.ico" alt="Sepatu Donasi" width={32} height={32} className="rounded-lg" />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-earth-400">
            <Shield className="h-3 w-3 text-brand-400" />
            Admin Panel
          </div>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-earth-800">
          <div className="p-3 rounded-xl bg-earth-800">
            <p className="text-sm font-semibold text-white truncate">{user?.nama}</p>
            <p className="text-xs text-earth-400 truncate">{user?.email}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all',
                pathname === href || pathname.startsWith(href + '/')
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-earth-400 hover:bg-earth-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-earth-800 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-earth-400 hover:bg-earth-800 hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Lihat Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-earth-400 hover:bg-earth-800 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main — offset by sidebar width */}
      <main className="flex-1 ml-64 min-h-screen overflow-auto">
        {children}
      </main>
    </div>
  )
}