'use client'

import { useEffect, useState } from 'react'
import { Package, CheckSquare, Gift, TrendingUp } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/api'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface DashboardData {
  user: any
  streak: {
    minggu_ke: number
    hari_selesai: number
    hari_target: number
    checked_days: number[]
    checked_today: boolean
    streak_done: boolean
    reward_claimed: boolean
  }
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [data, setData]       = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me').then((r) => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  const streak = data?.streak
  const DAYS   = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900">
          Halo, <span className="text-brand-500">{user?.nama?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-earth-500 mt-1">Pantau donasi dan streak check-in harianmu di sini.</p>
      </div>

      {/* Streak Card */}
      <div className="card p-6 mb-6 bg-gradient-to-br from-brand-500 to-brand-700 text-white border-0">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-brand-100 text-sm font-medium">Streak Minggu Ke-{streak?.minggu_ke ?? 1}</p>
            <h2 className="text-2xl font-bold mt-0.5">
              {loading ? '...' : `${streak?.hari_selesai ?? 0} / ${streak?.hari_target ?? 7} Hari`}
            </h2>
          </div>
          {streak?.streak_done && !streak?.reward_claimed && (
            <Link href="/dashboard/reward" className="rounded-xl bg-white text-brand-600 px-4 py-2 text-sm font-bold hover:bg-brand-50 transition-colors shadow">
              🎁 Klaim Reward!
            </Link>
          )}
        </div>

        {/* 7-day calendar */}
        <div className="grid grid-cols-7 gap-2">
          {DAYS.map((day, i) => {
            const hariKe    = i + 1
            const isDone    = streak?.checked_days?.includes(hariKe) ?? false
            const isToday   = !isDone && (streak?.hari_selesai ?? 0) === i
            return (
              <div key={day} className="flex flex-col items-center gap-1.5">
                <span className="text-xs text-brand-200">{day}</span>
                <div className={cn(
                  'h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all',
                  isDone
                    ? 'bg-white text-brand-600 shadow-sm'
                    : isToday
                    ? 'bg-brand-400 text-white ring-2 ring-white/50 animate-pulse'
                    : 'bg-brand-600/50 text-brand-200'
                )}>
                  {isDone ? '✓' : hariKe}
                </div>
              </div>
            )
          })}
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="h-2 rounded-full bg-brand-600/50 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: loading ? '0%' : `${((streak?.hari_selesai ?? 0) / (streak?.hari_target ?? 7)) * 100}%` }}
            />
          </div>
          <p className="text-xs text-brand-200 mt-1.5">
            {streak?.checked_today
              ? 'Sudah check-in hari ini ✓'
              : 'Belum check-in hari ini — jangan lupa upload foto!'}
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { href: '/dashboard/checkin',  icon: CheckSquare, label: 'Check-in Sekarang', desc: 'Upload foto sepatu harianmu',  color: 'text-green-600',  bg: 'bg-green-50'  },
          { href: '/dashboard/donasi',   icon: Package,     label: 'Donasi Sepatu',     desc: 'Kirim sepatu layak pakaimu',  color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { href: '/dashboard/reward',   icon: Gift,        label: 'Lihat Reward',      desc: 'Cek reward yang tersedia',    color: 'text-brand-600',  bg: 'bg-brand-50'  },
        ].map(({ href, icon: Icon, label, desc, color, bg }) => (
          <Link key={href} href={href} className="card p-5 hover:shadow-md transition-all group">
            <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <h3 className="font-semibold text-earth-900">{label}</h3>
            <p className="text-sm text-earth-400 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
