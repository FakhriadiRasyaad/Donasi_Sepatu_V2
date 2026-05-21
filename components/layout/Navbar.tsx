'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, ShoppingBag, User, LogOut, LayoutDashboard, Shield } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const navLinks = [
  { href: '/',        label: 'Home' },
  { href: '/galeri',  label: 'Galeri' },
  { href: '/#donasi', label: 'Donasi' },
  { href: '/artikel', label: 'Artikel'},
  { href: '/#tentang',label: 'Tentang Kami' },
]

export default function Navbar() {
  const pathname    = usePathname()
  const router      = useRouter()
  const { user, isLoggedIn, clearAuth, isAdmin } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {}
    clearAuth()
    router.push('/')
    toast.success('Sampai jumpa!')
  }

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/30 shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 shadow-sm group-hover:bg-brand-600 transition-colors">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-earth-900 text-lg leading-none">
              Sepatu<span className="text-brand-500">Donasi</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === link.href
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-earth-600 hover:text-earth-900 hover:bg-earth-50'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth section */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn() ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-xl border border-earth-200 bg-white px-3 py-2 text-sm font-medium text-earth-700 shadow-sm hover:bg-earth-50 transition-colors"
                >
                  <div className="h-7 w-7 rounded-lg bg-brand-100 flex items-center justify-center">
                    <User className="h-4 w-4 text-brand-600" />
                  </div>
                  <span className="max-w-[120px] truncate">{user?.nama}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-earth-100 bg-white shadow-xl py-1 z-50">
                    {isAdmin() && (
                      <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-earth-700 hover:bg-earth-50"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Shield className="h-4 w-4 text-brand-500" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-earth-700 hover:bg-earth-50"
                      onClick={() => setProfileOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4 text-earth-500" />
                      Dashboard
                    </Link>
                    <hr className="my-1 border-earth-100" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/auth/login" className="btn-ghost text-sm">
                  Masuk
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm">
                  Daftar Gratis
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden btn-ghost p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden py-4 border-t border-earth-100 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-earth-700 hover:bg-earth-50"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-earth-100" />
            {isLoggedIn() ? (
              <>
                <Link href="/dashboard" className="block px-4 py-2.5 text-sm text-earth-700 hover:bg-earth-50 rounded-xl" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-2 pt-1">
                <Link href="/auth/login" className="btn-secondary flex-1 text-center text-sm" onClick={() => setOpen(false)}>Masuk</Link>
                <Link href="/auth/register" className="btn-primary flex-1 text-center text-sm" onClick={() => setOpen(false)}>Daftar</Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
