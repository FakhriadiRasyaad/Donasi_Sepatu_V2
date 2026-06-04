'use client'

import { useEffect, useState } from 'react'
import { Gift, Loader2, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Claim {
  user: {
    id: number
    nama: string
    email: string
  }
  reward: {
    id: number
    nama_reward: string
    jenis: string
  }
  minggu_ke: number
  unique_code: string | null
  claimed_at: string
}

export default function AdminKlaimRewardPage() {
  const pathname = usePathname()
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  useEffect(() => {
    const fetchClaims = async () => {
      setLoading(true)
      try {
        const r = await api.get(`/admin/rewards/claims?page=${page}`)
        setClaims(r.data.data.claims)
        setLastPage(r.data.data.pagination.last_page)
      } catch (err) {
        toast.error('Gagal memuat riwayat klaim.')
      } finally {
        setLoading(false)
      }
    }
    fetchClaims()
  }, [page])

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header & Tabs */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2 mb-6">
          <Gift className="h-6 w-6 text-brand-500" /> Reward Manager
        </h1>
        
        <div className="flex border-b border-earth-200">
          <Link
            href="/admin/reward"
            className="px-6 py-3 font-medium text-sm text-earth-500 hover:text-earth-700 transition-colors border-b-2 border-transparent"
          >
            Manajemen Reward
          </Link>
          <Link
            href="/admin/reward/klaim"
            className="px-6 py-3 font-medium text-sm text-brand-600 border-b-2 border-brand-500"
          >
            Riwayat Klaim
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-earth-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-earth-600">
              <thead className="bg-stone-50 border-b border-earth-200 text-earth-700 font-medium">
                <tr>
                  <th className="px-6 py-4">Waktu Klaim</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Reward</th>
                  <th className="px-6 py-4 text-center">Kode Unik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-100">
                {claims.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-earth-400">
                      <Clock className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      Belum ada riwayat klaim reward.
                    </td>
                  </tr>
                ) : (
                  claims.map((claim, idx) => (
                    <tr key={idx} className="hover:bg-earth-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDate(claim.claimed_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-earth-900">{claim.user.nama}</div>
                        <div className="text-xs text-earth-400">{claim.user.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-earth-900">{claim.reward.nama_reward}</div>
                        <div className="text-xs text-brand-600 capitalize">{claim.reward.jenis} (Minggu ke-{claim.minggu_ke})</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {claim.unique_code ? (
                          <span className="font-mono bg-green-50 text-green-700 border border-green-200 rounded-lg px-3 py-1 font-bold tracking-widest text-xs">
                            {claim.unique_code}
                          </span>
                        ) : (
                          <span className="text-earth-400 italic text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="px-6 py-4 border-t border-earth-100 bg-stone-50 flex justify-center gap-2">
              {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-lg text-sm font-medium transition-all ${
                    page === p
                      ? 'bg-brand-500 text-white'
                      : 'bg-white border border-earth-200 text-earth-600 hover:border-brand-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
