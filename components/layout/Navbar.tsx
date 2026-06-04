'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, User, LogOut, LayoutDashboard, Shield } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

// BARU - pakai hash terpisah
const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/', label: 'Donasi', hash: 'donasi' },
  { href: '/', label: 'Tentang Kami', hash: 'tentang' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoggedIn, clearAuth, isAdmin } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch { }
    clearAuth()
    router.push('/')
    toast.success('Sampai jumpa!')
  }

  const handleNavClick = (href: string, hash?: string) => {
    setOpen(false)
    if (hash) {
      if (pathname === '/') {
        // Sudah di homepage, scroll langsung
        const el = document.getElementById(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        // Dari halaman lain, navigate ke home dulu lalu scroll
        router.push(`/#${hash}`)
      }
    }
  }

  return (
    <header className="sticky top-0 z-[9999] glass border-b border-earth-200/50 shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo — hanya favicon */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <Image
              src="/favicon.ico"
              alt="Sepatu Donasi"
              width={36}
              height={36}
              className="rounded-lg group-hover:scale-105 transition-transform"
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = !link.hash && pathname === link.href

              if (link.hash) {
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNavClick(link.href, link.hash)}
                    className="relative px-4 py-2 rounded-lg text-sm font-medium transition-colors text-earth-600 hover:text-brand-600 hover:bg-brand-50 min-h-[40px] flex items-center"
                  >
                    {link.label}
                  </button>
                )
              }

              return (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  className={cn(
                    'relative px-4 py-2 rounded-lg text-sm font-medium transition-colors min-h-[40px] flex items-center',
                    isActive
                      ? 'bg-brand-50 text-brand-600'
                      : 'text-earth-600 hover:text-brand-600 hover:bg-brand-50'
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          {/* Auth section */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn() ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-xl border border-earth-200 bg-white px-3 py-2 text-sm font-medium text-earth-700 shadow-sm hover:bg-earth-50 transition-colors min-h-[40px]"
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
                <Link href="/auth/login" className="btn-ghost text-sm min-h-[40px]">Masuk</Link>
                <Link href="/auth/register" className="btn-primary text-sm min-h-[40px]">Daftar Gratis</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 rounded-lg text-earth-600 hover:bg-earth-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center" onClick={() => setOpen(!open)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden py-4 border-t border-earth-100 space-y-1">
            {navLinks.map((link) => {
              if (link.hash) {
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNavClick(link.href, link.hash)}
                    className="w-full text-left block px-4 py-3 rounded-xl text-sm font-medium text-earth-700 hover:bg-brand-50 hover:text-brand-600 min-h-[44px]"
                  >
                    {link.label}
                  </button>
                )
              }
              return (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  className="block px-4 py-3 rounded-xl text-sm font-medium text-earth-700 hover:bg-brand-50 hover:text-brand-600 min-h-[44px]"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
            <hr className="my-2 border-earth-100" />
            {isLoggedIn() ? (
              <>
                <Link
                  href="/dashboard"
                  className="block px-4 py-3 text-sm text-earth-700 hover:bg-earth-50 rounded-xl min-h-[44px]"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl min-h-[44px]"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-2 pt-1">
                <Link href="/auth/login" className="btn-secondary flex-1 text-center text-sm min-h-[44px]" onClick={() => setOpen(false)}>Masuk</Link>
                <Link href="/auth/register" className="btn-primary flex-1 text-center text-sm min-h-[44px]" onClick={() => setOpen(false)}>Daftar</Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}