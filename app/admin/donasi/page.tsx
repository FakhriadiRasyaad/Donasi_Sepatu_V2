'use client'

import { useEffect, useState, useRef } from 'react'
import { Search, Loader2, ChevronDown, Package, X, DollarSign, Upload, Camera, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { statusLabel, kondisiLabel, formatDate, cn } from '@/lib/utils'

interface Donation {
  id: number
  nama_sepatu: string
  ukuran: string
  kondisi: number
  harga: number | null
  deskripsi: string | null
  foto_url: string | null
  foto_bukti_url: string | null
  metode_pengiriman: string
  nama_ekspedisi: string | null
  no_resi: string | null
  status: string
  catatan_admin: string | null
  nama_donatur: string
  email_donatur: string
  diverifikasi_oleh: string | null
  verified_at: string | null
  created_at: string
}

function formatRupiah(value: number | null): string {
  if (!value) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value)
}

export default function AdminDonasiPage() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [updating, setUpdating] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [fotoModal, setFotoModal] = useState<string | null>(null)
  const [formData, setFormData] = useState<Record<number, {
    harga: string
    status: string
    catatan_admin: string
    no_resi: string
    foto_bukti_file: File | null
    foto_bukti_preview: string | null
  }>>({})

  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (filter) params.set('status', filter)
      if (search) params.set('search', search)

      const r = await api.get(`/admin/donations?${params}`)
      setDonations(r.data.data.donations)
      setLastPage(r.data.data.pagination.last_page)
      setTotal(r.data.data.pagination.total)
    } catch (err) {
      toast.error('Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filter, search, page])

  const handleExpand = (id: number) => {
    const d = donations.find(x => x.id === id)
    if (d && !formData[id]) {
      setFormData(prev => ({
        ...prev,
        [id]: {
          harga: d.harga?.toString() ?? '',
          status: d.status,
          catatan_admin: d.catatan_admin ?? '',
          no_resi: d.no_resi ?? '',
          foto_bukti_file: null,
          foto_bukti_preview: null,
        }
      }))
    }
    setExpanded(expanded === id ? null : id)
  }

  const handleFileSelect = (id: number, file: File | null) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 2MB')
      return
    }
    const preview = URL.createObjectURL(file)
    setFormData(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        foto_bukti_file: file,
        foto_bukti_preview: preview,
      }
    }))
  }

  const removeFotoBukti = (id: number) => {
    const form = formData[id]
    if (form?.foto_bukti_preview) {
      URL.revokeObjectURL(form.foto_bukti_preview)
    }
    setFormData(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        foto_bukti_file: null,
        foto_bukti_preview: null,
      }
    }))
  }

  const updateDonation = async (id: number) => {
    const form = formData[id]
    if (!form) return

    setUpdating(id)
    try {
      // Jika ada foto bukti, kirim via POST multipart
      if (form.foto_bukti_file) {
        const fd = new FormData()
        fd.append('status', form.status)
        if (form.harga) fd.append('harga', form.harga)
        if (form.catatan_admin) fd.append('catatan_admin', form.catatan_admin)
        if (form.no_resi) fd.append('no_resi', form.no_resi)
        fd.append('foto_bukti', form.foto_bukti_file)

        await api.post(`/admin/donations/${id}/update`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        // Tanpa foto, pakai PATCH biasa (JSON)
        const payload: any = {}
        if (form.harga) payload.harga = parseInt(form.harga)
        if (form.status) payload.status = form.status
        if (form.catatan_admin) payload.catatan_admin = form.catatan_admin
        if (form.no_resi) payload.no_resi = form.no_resi

        await api.patch(`/admin/donations/${id}`, payload)
      }

      toast.success('Donasi berhasil diperbarui!')
      // Clean up preview URL
      if (form.foto_bukti_preview) {
        URL.revokeObjectURL(form.foto_bukti_preview)
      }
      // Reset form for this donation
      setFormData(prev => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      setExpanded(null)
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal update.')
    } finally {
      setUpdating(null)
    }
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500',
    diterima: 'bg-green-500',
    disalurkan: 'bg-blue-500',
    ditolak: 'bg-red-500',
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
          <DollarSign className="h-6 w-6 text-brand-500" /> Manajemen Donasi
        </h1>
        <p className="text-earth-500 mt-1">Total: {total} donasi | Page: {page}/{lastPage}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-earth-400" />
          <input
            className="input pl-9"
            placeholder="Cari nama sepatu atau donatur..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <select
          className="input w-auto min-w-36"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value)
            setPage(1)
          }}
        >
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="diterima">Diterima</option>
          <option value="disalurkan">Disalurkan</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : donations.length === 0 ? (
        <div className="card p-16 text-center text-earth-400">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Tidak ada donasi ditemukan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {donations.map((d) => {
            const st = statusLabel(d.status)
            const ko = kondisiLabel(d.kondisi)
            const isExp = expanded === d.id
            const form = formData[d.id]

            return (
              <div key={d.id} className="card overflow-hidden">
                {/* Row utama */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => handleExpand(d.id)}
                >
                  {/* Foto */}
                  <div
                    className="h-14 w-14 rounded-xl overflow-hidden bg-earth-100 flex-shrink-0 cursor-zoom-in relative group"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (d.foto_url) setFotoModal(d.foto_url)
                    }}
                  >
                    {d.foto_url ? (
                      <>
                        <img
                          src={d.foto_url}
                          alt={d.nama_sepatu}
                          className="object-cover w-full h-full group-hover:opacity-80 transition"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/20">
                          <Search className="h-4 w-4 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <Package className="h-6 w-6 text-earth-300" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-earth-900 truncate">{d.nama_sepatu}</p>
                    <p className="text-sm text-earth-500">
                      Ukuran {d.ukuran} · <span className={ko.color}>{ko.label}</span>
                      {d.harga && (
                        <span className="ml-2 font-semibold text-brand-500">
                          {formatRupiah(d.harga)}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-earth-400 mt-0.5">
                      Dari: {d.nama_donatur} · {formatDate(d.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {d.foto_bukti_url && (
                      <span className="flex items-center gap-1 text-xs text-brand-600 bg-brand-50 px-2 py-1 rounded-full">
                        <CheckCircle className="h-3 w-3" />
                        Bukti
                      </span>
                    )}
                    <span className={`badge ${st.bg} ${st.color}`}>{st.label}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-earth-400 transition-transform',
                        isExp && 'rotate-180'
                      )}
                    />
                  </div>
                </div>

                {/* Detail panel */}
                {isExp && form && (
                  <div className="border-t border-earth-100 p-5 bg-stone-50 space-y-4">
                    {/* Foto besar + info */}
                    <div className="flex gap-4">
                      {/* Foto Donatur */}
                      {d.foto_url && (
                        <div
                          className="relative h-32 w-32 rounded-xl overflow-hidden flex-shrink-0 cursor-zoom-in"
                          onClick={() => setFotoModal(d.foto_url)}
                        >
                          <img
                            src={d.foto_url}
                            alt={d.nama_sepatu}
                            className="object-cover w-full h-full hover:opacity-90 transition"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition bg-black/20">
                            <Search className="h-5 w-5 text-white" />
                          </div>
                          <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">
                            Foto Donatur
                          </span>
                        </div>
                      )}

                      {/* Foto Bukti (existing) */}
                      {d.foto_bukti_url && (
                        <div
                          className="relative h-32 w-32 rounded-xl overflow-hidden flex-shrink-0 cursor-zoom-in border-2 border-brand-300"
                          onClick={() => setFotoModal(d.foto_bukti_url)}
                        >
                          <img
                            src={d.foto_bukti_url}
                            alt="Bukti penerimaan"
                            className="object-cover w-full h-full hover:opacity-90 transition"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition bg-black/20">
                            <Search className="h-5 w-5 text-white" />
                          </div>
                          <span className="absolute bottom-1 left-1 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 rounded">
                            Bukti Diterima
                          </span>
                        </div>
                      )}

                      <div className="flex-1 space-y-1 text-sm">
                        <p>
                          <span className="text-earth-400">Nama:</span>{' '}
                          <span className="font-medium">{d.nama_sepatu}</span>
                        </p>
                        <p>
                          <span className="text-earth-400">Ukuran:</span> {d.ukuran}
                        </p>
                        <p>
                          <span className="text-earth-400">Kondisi:</span>{' '}
                          <span className={ko.color}>
                            {ko.label} ({d.kondisi}%)
                          </span>
                        </p>
                        <p>
                          <span className="text-earth-400">Donatur:</span> {d.nama_donatur} (
                          {d.email_donatur})
                        </p>
                        <p>
                          <span className="text-earth-400">Pengiriman:</span>{' '}
                          {d.metode_pengiriman === 'ekspedisi'
                            ? `Ekspedisi (${d.nama_ekspedisi})`
                            : 'Antar Langsung'}
                        </p>
                        {d.no_resi && (
                          <p>
                            <span className="text-earth-400">Resi:</span> {d.no_resi}
                          </p>
                        )}
                      </div>
                    </div>

                    {d.deskripsi && (
                      <p className="text-sm text-earth-600 italic bg-white p-3 rounded-xl border border-earth-100">
                        "{d.deskripsi}"
                      </p>
                    )}

                    {/* Form inputs */}
                    <div className="bg-white p-4 rounded-xl border border-earth-200 space-y-4">
                      {/* Upload Foto Bukti */}
                      <div>
                        <label className="label flex items-center gap-1.5">
                          <Camera className="h-4 w-4 text-brand-500" />
                          Foto After
                        </label>
                        <p className="text-xs text-earth-400 mb-2">
                          Upload foto sepatu yang sudah di reparasi (jpeg, png, webp).
                        </p>

                        {/* Preview foto yang akan diupload */}
                        {form.foto_bukti_preview ? (
                          <div className="relative inline-block">
                            <img
                              src={form.foto_bukti_preview}
                              alt="Preview bukti"
                              className="h-28 w-28 object-cover rounded-xl border-2 border-brand-400"
                            />
                            <button
                              type="button"
                              onClick={() => removeFotoBukti(d.id)}
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            <span className="absolute bottom-1 left-1 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 rounded">
                              Baru
                            </span>
                          </div>
                        ) : (
                          // asdasd
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[d.id]?.click()}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed border-earth-300 bg-earth-50 hover:border-brand-400 hover:bg-brand-50 transition-colors text-sm text-earth-600 hover:text-brand-600 w-full sm:w-auto"
                          >
                            <Upload className="h-5 w-5" />
                            <span>
                              {d.foto_bukti_url ? 'Upload foto after' : 'Upload foto after'}
                            </span>
                          </button>
                        )}

                        <input
                          ref={(el) => { fileInputRefs.current[d.id] = el }}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null
                            handleFileSelect(d.id, file)
                            // Reset input value so same file can be selected again
                            e.target.value = ''
                          }}
                        />
                      </div>

                      {/* Harga */}
                      <div>
                        <label className="label">Harga Jual (Rp)</label>
                        <input
                          className="input"
                          type="number"
                          min="0"
                          placeholder="cth: 50000"
                          value={form.harga}
                          onChange={(e) =>
                            setFormData(prev => ({
                              ...prev,
                              [d.id]: { ...form, harga: e.target.value }
                            }))
                          }
                        />
                        <p className="text-xs text-earth-400 mt-1">
                          Harga yang tampil ke pembeli di galeri
                        </p>
                      </div>

                      {/* Status */}
                      <div>
                        <label className="label">Status</label>
                        <select
                          className="input"
                          value={form.status}
                          onChange={(e) =>
                            setFormData(prev => ({
                              ...prev,
                              [d.id]: { ...form, status: e.target.value }
                            }))
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="diterima">Diterima</option>
                          <option value="disalurkan">Disalurkan</option>
                          <option value="ditolak">Ditolak</option>
                        </select>
                      </div>

                      {/* No Resi */}
                      <div>
                        <label className="label">No. Resi (opsional)</label>
                        <input
                          className="input"
                          type="text"
                          placeholder="JNE123456789"
                          value={form.no_resi}
                          onChange={(e) =>
                            setFormData(prev => ({
                              ...prev,
                              [d.id]: { ...form, no_resi: e.target.value }
                            }))
                          }
                        />
                      </div>

                      {/* Catatan */}
                      <div>
                        <label className="label">Catatan Admin (opsional)</label>
                        <textarea
                          className="input resize-none"
                          rows={2}
                          placeholder="Catatan untuk pendonasi..."
                          value={form.catatan_admin}
                          onChange={(e) =>
                            setFormData(prev => ({
                              ...prev,
                              [d.id]: { ...form, catatan_admin: e.target.value }
                            }))
                          }
                        />
                      </div>
                    </div>

                    {d.catatan_admin && (
                      <p className="text-sm text-earth-500 bg-yellow-50 border border-yellow-100 rounded-xl p-3">
                        Catatan lama: {d.catatan_admin}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateDonation(d.id)}
                        disabled={updating === d.id}
                        className="btn-primary flex-1"
                      >
                        {updating === d.id && <Loader2 className="h-4 w-4 animate-spin" />}
                        Simpan Perubahan
                      </button>
                      <button
                        onClick={() => setExpanded(null)}
                        className="btn-ghost flex-1"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn(
                'h-9 w-9 rounded-xl text-sm font-medium transition-all',
                page === p
                  ? 'bg-brand-500 text-white'
                  : 'bg-white border border-earth-200 text-earth-600 hover:border-brand-300'
              )}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Modal foto fullscreen */}
      {fotoModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setFotoModal(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFotoModal(null)}
              className="absolute -top-10 right-0 text-white hover:text-earth-300 transition-colors"
            >
              <X className="h-8 w-8" />
            </button>
            <img
              src={fotoModal}
              alt="Detail foto sepatu"
              className="w-full h-full object-contain rounded-2xl max-h-[85vh]"
            />
          </div>
        </div>
      )}
    </div>
  )
}