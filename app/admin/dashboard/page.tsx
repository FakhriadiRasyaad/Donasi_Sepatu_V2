'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Package, Users, Gift, LayoutGrid, TrendingUp, Clock, CheckCircle, Send } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/api'

interface Stats {
  total_donasi: number
  total_disalurkan: number
  total_diterima: number
  total_pending: number
}

export default function AdminDashboardPage() {
  const { isAdmin, isLoggedIn } = useAuthStore()
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    if (!isLoggedIn() || !isAdmin()) { router.replace('/'); return }
    api.get('/content/homepage').then((r) => setStats(r.data.data?.statistik))
  }, [isAdmin, isLoggedIn, router])

  const cards = [
    { label: 'Total Donasi',    value: stats?.total_donasi,     icon: Package,     color: 'text-blue-600',   bg: 'bg-blue-50',   href: '/admin/donasi' },
    { label: 'Menunggu Review', value: stats?.total_pending,     icon: Clock,       color: 'text-yellow-600', bg: 'bg-yellow-50', href: '/admin/donasi?status=pending' },
    { label: 'Telah Diterima',  value: stats?.total_diterima,    icon: CheckCircle, color: 'text-green-600',  bg: 'bg-green-50',  href: '/admin/donasi?status=diterima' },
    { label: 'Disalurkan',      value: stats?.total_disalurkan,  icon: Send,        color: 'text-brand-600',  bg: 'bg-brand-50',  href: '/admin/donasi?status=disalurkan' },
  ]

  const shortcuts = [
    { href: '/admin/donasi',  icon: Package,     label: 'Kelola Donasi',  desc: 'Approve & update status donasi masuk' },
    { href: '/admin/konten',  icon: LayoutGrid,  label: 'CMS Konten',     desc: 'Edit teks & gambar halaman utama'      },
    { href: '/admin/reward',  icon: Gift,        label: 'Reward Manager', desc: 'Set reward mingguan untuk user'        },
    { href: '/admin/users',   icon: Users,       label: 'Manajemen User', desc: 'Kelola akun dan akses pengguna'        },
  ]

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900">Admin Dashboard</h1>
        <p className="text-earth-500 mt-1">Ringkasan data platform SepatuDonasi.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, bg, href }) => (
          <Link key={label} href={href} className="card p-5 hover:shadow-md transition-all group">
            <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-earth-900">{value ?? '—'}</p>
            <p className="text-sm text-earth-500 mt-0.5">{label}</p>
          </Link>
        ))}
      </div>

      {/* Quick access */}
      <h2 className="font-semibold text-earth-900 mb-4">Menu Admin</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {shortcuts.map(({ href, icon: Icon, label, desc }) => (
          <Link key={href} href={href} className="card p-6 flex items-start gap-4 hover:shadow-md transition-all group">
            <div className="h-11 w-11 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-100 transition-colors">
              <Icon className="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <h3 className="font-semibold text-earth-900">{label}</h3>
              <p className="text-sm text-earth-400 mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
