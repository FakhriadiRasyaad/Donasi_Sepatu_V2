'use client'

import { useEffect, useState, useRef } from 'react'
import { Gift, Star, Loader2, CheckCircle, Lock, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { toPng } from 'html-to-image'

interface Reward {
  id: number
  nama_reward: string
  jenis: string
  deskripsi: string
  kode_kupon?: string
  nilai: string | null
  sudah_diklaim: boolean
  unique_code?: string | null
}

interface StreakData {
  hari_selesai: number
  hari_target: number
  streak_done: boolean
  reward_claimed: boolean
}

export default function RewardPage() {
  const [rewards, setRewards] = useState<Reward[]>([])
  const [streak, setStreak] = useState<StreakData | null>(null)
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState<number | null>(null)
  const ticketRefs = useRef<Record<number, HTMLDivElement | null>>({})

  const downloadTicket = async (rewardId: number, uniqueCode?: string | null) => {
    const node = ticketRefs.current[rewardId]
    if (!node || !uniqueCode) return

    try {
      toast.loading('Menyiapkan tiket...', { id: 'download' })
      const dataUrl = await toPng(node, { quality: 0.95, backgroundColor: '#ffffff' })
      const link = document.createElement('a')
      link.download = `Tiket-Reward-${uniqueCode}.png`
      link.href = dataUrl
      link.click()
      toast.success('Tiket berhasil diunduh!', { id: 'download' })
    } catch (err) {
      toast.error('Gagal mengunduh tiket', { id: 'download' })
    }
  }

  useEffect(() => {
    Promise.all([
      api.get('/rewards'),
      api.get('/checkin/status'),
    ]).then(([r, s]) => {
      setRewards(r.data.data.rewards ?? [])
      setStreak(s.data.data)
    }).catch(() => toast.error('Gagal memuat data reward.'))
      .finally(() => setLoading(false))
  }, [])

  const handleClaim = async (rewardId: number) => {
    setClaiming(rewardId)
    try {
      const r = await api.post(`/rewards/${rewardId}/claim`)
      const uniqueCode = r.data.data.reward.unique_code
      toast.success(r.data.message)
      setRewards(prev => prev.map(rw =>
        rw.id === rewardId ? { ...rw, sudah_diklaim: true, unique_code: uniqueCode } : rw
      ))
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal klaim reward.')
    } finally {
      setClaiming(null)
    }
  }

  const isStreakDone = streak?.streak_done ?? false

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
          <Gift className="h-6 w-6 text-brand-500" /> Reward Tersedia
        </h1>
        <p className="text-earth-500 mt-1">
          Selesaikan streak 7 hari check-in untuk mengklaim reward.
        </p>
      </div>

      {/* Status streak */}
      <div className={`card p-5 mb-6 flex items-center gap-4 ${isStreakDone ? 'bg-green-50 border-green-200' : 'bg-stone-50 border-earth-200'}`}>
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isStreakDone ? 'bg-green-100' : 'bg-earth-100'}`}>
          {isStreakDone
            ? <CheckCircle className="h-6 w-6 text-green-600" />
            : <Lock className="h-6 w-6 text-earth-400" />}
        </div>
        <div>
          <p className={`font-semibold ${isStreakDone ? 'text-green-800' : 'text-earth-700'}`}>
            {isStreakDone
              ? 'Streak selesai! Klaim reward kamu 🎉'
              : `Streak: ${streak?.hari_selesai ?? 0}/${streak?.hari_target ?? 7} hari`}
          </p>
          <p className={`text-sm ${isStreakDone ? 'text-green-600' : 'text-earth-400'}`}>
            {isStreakDone
              ? 'Kamu berhak mendapatkan reward di bawah ini.'
              : `Selesaikan ${(streak?.hari_target ?? 7) - (streak?.hari_selesai ?? 0)} hari lagi untuk unlock reward.`}
          </p>
        </div>
      </div>

      {/* Reward aktif */}
      {rewards.length === 0 ? (
        <div className="card p-12 text-center text-earth-400">
          <Star className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada reward aktif saat ini.</p>
          <p className="text-sm mt-1">Admin sedang menyiapkan reward baru. Cek lagi nanti ya!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rewards.map((reward) => (
            <div
              key={reward.id}
              className={`card p-6 transition-all ${reward.sudah_diklaim ? 'opacity-75' : isStreakDone ? 'hover:shadow-md' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="badge bg-brand-100 text-brand-700 capitalize text-xs">
                      {reward.jenis}
                    </span>
                    {reward.nilai && (
                      <span className="text-brand-500 font-bold text-sm">{reward.nilai}</span>
                    )}
                  </div>

                  <h3 className="font-bold text-earth-900 text-lg">{reward.nama_reward}</h3>
                  <p className="text-earth-500 text-sm mt-1 leading-relaxed">{reward.deskripsi}</p>

                  {/* Tampilkan tiket reward jika sudah diklaim */}
                  {reward.sudah_diklaim && reward.unique_code && (
                    <div className="mt-5 space-y-3">
                      {/* TICKET UI (untuk didownload) */}
                      <div 
                        ref={(el) => { ticketRefs.current[reward.id] = el }}
                        className="relative p-6 rounded-2xl border-2 border-brand-200 bg-gradient-to-br from-brand-50 to-white overflow-hidden w-full max-w-sm"
                      >
                        {/* Decorative circles */}
                        <div className="absolute -left-4 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-stone-50 border-r-2 border-brand-200"></div>
                        <div className="absolute -right-4 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-stone-50 border-l-2 border-brand-200"></div>
                        
                        <div className="text-center space-y-3">
                          <Gift className="h-8 w-8 text-brand-500 mx-auto" />
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-brand-600 font-bold mb-1">Tiket Klaim Reward</p>
                            <h4 className="font-display font-bold text-earth-900 text-lg leading-tight">{reward.nama_reward}</h4>
                          </div>
                          
                          <div className="py-3 my-3 border-y border-dashed border-brand-200">
                            <p className="text-xs text-earth-500 mb-1">Kode Unik / Verifikasi:</p>
                            <p className="font-mono font-bold text-brand-600 text-xl tracking-widest bg-white py-2 rounded-lg shadow-sm border border-brand-100">
                              {reward.unique_code}
                            </p>
                          </div>
                          
                          {reward.kode_kupon && (
                            <p className="text-xs font-semibold text-earth-600">
                              Kupon Tambahan: <span className="text-brand-500">{reward.kode_kupon}</span>
                            </p>
                          )}
                          <p className="text-[10px] text-earth-400">Tunjukkan tiket ini ke mitra SepatuDonasi</p>
                        </div>
                      </div>

                      <button
                        onClick={() => downloadTicket(reward.id, reward.unique_code)}
                        className="flex items-center justify-center gap-2 w-full max-w-sm btn-secondary py-2 text-sm"
                      >
                        <Download className="h-4 w-4" /> Unduh Tiket (Gambar)
                      </button>
                    </div>
                  )}
                </div>

                <div className="shrink-0 mt-1">
                  {reward.sudah_diklaim ? (
                    <div className="flex items-center gap-1.5 text-green-600 text-sm font-semibold">
                      <CheckCircle className="h-5 w-5" /> Diklaim
                    </div>
                  ) : (
                    <button
                      onClick={() => handleClaim(reward.id)}
                      disabled={!isStreakDone || claiming === reward.id}
                      className={`btn-primary text-sm px-5 py-2.5 ${!isStreakDone ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      {claiming === reward.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isStreakDone ? (
                        'Klaim Sekarang'
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}