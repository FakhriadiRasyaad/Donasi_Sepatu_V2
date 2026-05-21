'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Search, Loader2, ChevronDown, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { statusLabel, kondisiLabel, formatDate, cn } from '@/lib/utils'
import type { Donation, Pagination } from '@/types'

const STATUSES = ['', 'pending', 'diterima', 'disalurkan', 'ditolak']

export default function AdminDonasiPage() {
  const [donations, setDonations]   = useState<Donation[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState('')
  const [search, setSearch]         = useState('')
  const [page, setPage]             = useState(1)
  const [updating, setUpdating]     = useState<number | null>(null)
  const [expanded, setExpanded]     = useState<number | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (filter) params.set('status', filter)
      if (search) params.set('search', search)
      const r = await api.get(`/admin/donations?${params}`)
      setDonations(r.data.data.donations)
      setPagination(r.data.data.pagination)
    } catch { toast.error('Gagal memuat data.') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [filter, search, page])

  const updateStatus = async (id: number, status: string, catatan?: string) => {
    setUpdating(id)
    try {
      await api.patch(`/admin/donations/${id}`, { status, catatan_admin: catatan })
      toast.success(`Status diubah ke "${status}"`)
      fetchData()
      setExpanded(null)
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal update status.')
    } finally { setUpdating(null) }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-earth-900">Manajemen Donasi</h1>
        <p className="text-earth-500 mt-1">Review dan update status donasi dari user.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-earth-400" />
          <input
            className="input pl-9"
            placeholder="Cari nama sepatu atau donatur..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <select
          className="input w-auto min-w-36"
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1) }}
        >
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="diterima">Diterima</option>
          <option value="disalurkan">Disalurkan</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>
      ) : donations.length === 0 ? (
        <div className="card p-16 text-center text-earth-400">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Tidak ada donasi ditemukan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {donations.map((d: any) => {
            const st  = statusLabel(d.status)
            const ko  = kondisiLabel(d.kondisi)
            const isExp = expanded === d.id

            return (
              <div key={d.id} className="card overflow-hidden">
                {/* Row utama */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => setExpanded(isExp ? null : d.id)}
                >
                  {/* Foto thumbnail */}
                  <div className="h-14 w-14 rounded-xl overflow-hidden bg-earth-100 flex-shrink-0">
                    {d.foto_url
                      ? <Image src={d.foto_url} alt={d.nama_sepatu} width={56} height={56} className="object-cover w-full h-full" />
                      : <Package className="h-6 w-6 text-earth-300 m-auto mt-4" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-earth-900 truncate">{d.nama_sepatu}</p>
                    <p className="text-sm text-earth-500">
                      Ukuran {d.ukuran} · <span className={ko.color}>{ko.label}</span>
                    </p>
                    <p className="text-xs text-earth-400 mt-0.5">Dari: {d.nama_donatur} · {formatDate(d.created_at)}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`badge ${st.bg} ${st.color}`}>{st.label}</span>
                    <ChevronDown className={cn('h-4 w-4 text-earth-400 transition-transform', isExp && 'rotate-180')} />
                  </div>
                </div>

                {/* Expanded detail */}
                {isExp && (
                  <div className="border-t border-earth-100 p-4 bg-stone-50 space-y-4">
                    {d.deskripsi && <p className="text-sm text-earth-600 italic">"{d.deskripsi}"</p>}

                    <div className="flex flex-wrap gap-2 text-sm text-earth-600">
                      <span className="badge bg-earth-100 text-earth-600">{d.metode_pengiriman === 'ekspedisi' ? `Ekspedisi: ${d.nama_ekspedisi}` : 'Antar Langsung'}</span>
                      {d.no_resi && <span className="badge bg-blue-50 text-blue-600">Resi: {d.no_resi}</span>}
                      {d.email_donatur && <span className="badge bg-earth-100 text-earth-600">{d.email_donatur}</span>}
                    </div>

                    {d.catatan_admin && (
                      <p className="text-sm text-earth-500 bg-yellow-50 border border-yellow-100 rounded-xl p-3">
                        📝 Catatan: {d.catatan_admin}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-2">
                      {['diterima', 'disalurkan', 'ditolak'].map((s) => {
                        if (s === d.status) return null
                        const color = s === 'diterima' ? 'bg-green-500' : s === 'disalurkan' ? 'bg-blue-500' : 'bg-red-500'
                        return (
                          <button
                            key={s}
                            onClick={() => updateStatus(d.id, s)}
                            disabled={updating === d.id}
                            className={`inline-flex items-center gap-1.5 rounded-xl ${color} px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-opacity`}
                          >
                            {updating === d.id ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                            Tandai: {statusLabel(s).label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn('h-9 w-9 rounded-xl text-sm font-medium transition-all', page === p ? 'bg-brand-500 text-white' : 'bg-white border border-earth-200 text-earth-600 hover:border-brand-300')}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
