'use client'

import { useEffect, useState } from 'react'
import { Gift, Star, Loader2, CheckCircle, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Reward } from '@/types'

interface RewardData {
  minggu_ke: number
  rewards: (Reward & { sudah_diklaim: boolean })[]
}

export default function RewardPage() {
  const [data,    setData]    = useState<RewardData | null>(null)
  const [streak,  setStreak]  = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([
      api.get('/rewards'),
      api.get('/checkin/status'),
    ]).then(([r, s]) => {
      setData(r.data.data)
      setStreak(s.data.data)
    }).catch(() => toast.error('Gagal memuat data reward.'))
    .finally(() => setLoading(false))
  }, [])

  const handleClaim = async (rewardId: number) => {
    setClaiming(rewardId)
    try {
      const r = await api.post(`/rewards/${rewardId}/claim`)
      toast.success(r.data.message)
      // Update local state
      setData((prev) => prev ? {
        ...prev,
        rewards: prev.rewards.map((rw) =>
          rw.id === rewardId ? { ...rw, sudah_diklaim: true } : rw
        )
      } : prev)
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal klaim reward.')
    } finally {
      setClaiming(null)
    }
  }

  const isStreakDone = streak?.streak_done ?? false

  if (loading) {
    return <div className="p-8 flex items-center justify-center min-h-96"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
          <Gift className="h-6 w-6 text-brand-500" /> Reward Minggu Ini
        </h1>
        <p className="text-earth-500 mt-1">Selesaikan streak 7 hari untuk mendapatkan reward spesial.</p>
      </div>

      {/* Streak status banner */}
      <div className={`card p-5 mb-6 flex items-center gap-4 ${isStreakDone ? 'bg-green-50 border-green-200' : 'bg-earth-50 border-earth-200'}`}>
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isStreakDone ? 'bg-green-100' : 'bg-earth-100'}`}>
          {isStreakDone
            ? <CheckCircle className="h-6 w-6 text-green-600" />
            : <Lock className="h-6 w-6 text-earth-400" />}
        </div>
        <div>
          <p className={`font-semibold ${isStreakDone ? 'text-green-800' : 'text-earth-700'}`}>
            {isStreakDone ? 'Streak 7 hari selesai! 🎉 Pilih reward kamu.' : `Streak: ${streak?.hari_selesai ?? 0}/7 hari`}
          </p>
          <p className={`text-sm ${isStreakDone ? 'text-green-600' : 'text-earth-400'}`}>
            {isStreakDone
              ? 'Kamu berhak mendapatkan reward minggu ini.'
              : `Selesaikan ${7 - (streak?.hari_selesai ?? 0)} hari lagi untuk unlock reward.`}
          </p>
        </div>
      </div>

      {/* Reward cards */}
      {!data?.rewards.length ? (
        <div className="card p-12 text-center text-earth-400">
          <Star className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Belum ada reward aktif untuk minggu ini.</p>
          <p className="text-sm mt-1">Cek lagi nanti ya!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.rewards.map((reward) => (
            <div key={reward.id} className={`card p-6 transition-all ${reward.sudah_diklaim ? 'opacity-70' : isStreakDone ? 'hover:shadow-md' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge bg-brand-100 text-brand-700 capitalize">{reward.jenis}</span>
                    {reward.nilai && <span className="text-sm font-bold text-brand-500">{reward.nilai}</span>}
                  </div>
                  <h3 className="font-bold text-earth-900 text-lg">{reward.nama_reward}</h3>
                  <p className="text-earth-500 text-sm mt-1 leading-relaxed">{reward.deskripsi}</p>

                  {reward.sudah_diklaim && reward.kode_kupon && (
                    <div className="mt-3 p-3 rounded-xl bg-green-50 border border-green-200">
                      <p className="text-xs text-green-600 font-medium mb-1">Kode Kupon Kamu:</p>
                      <p className="font-mono font-bold text-green-800 text-lg tracking-widest">{reward.kode_kupon}</p>
                    </div>
                  )}
                </div>

                <div className="shrink-0">
                  {reward.sudah_diklaim ? (
                    <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                      <CheckCircle className="h-4 w-4" /> Diklaim
                    </div>
                  ) : (
                    <button
                      onClick={() => handleClaim(reward.id)}
                      disabled={!isStreakDone || claiming === reward.id}
                      className={`btn-primary text-sm px-5 py-2 ${!isStreakDone ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      {claiming === reward.id
                        ? <Loader2 className="h-4 w-4 animate-spin" />
                        : isStreakDone ? 'Klaim' : <Lock className="h-4 w-4" />}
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
