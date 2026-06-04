'use client'
// dashboard/donasi.page.tsx
import { useEffect, useState } from 'react'
import { Package, Plus, Loader2, X, Upload, Search } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { useCallback } from 'react'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { statusLabel, kondisiLabel, formatDate, cn } from '@/lib/utils'

const schema = z.object({
  nama_sepatu: z.string().min(1, 'Nama sepatu wajib diisi'),
  ukuran: z.string().regex(/^\d{1,3}(\.\d)?$/, 'Format ukuran tidak valid'),
  kondisi: z.coerce.number().min(1).max(100),
  deskripsi: z.string().optional(),
  metode_pengiriman: z.enum(['antar_langsung', 'ekspedisi']),
  nama_ekspedisi: z.string().optional(),
}).refine((d) => {
  if (d.metode_pengiriman === 'ekspedisi' && !d.nama_ekspedisi) return false
  return true
}, { message: 'Nama ekspedisi wajib diisi', path: ['nama_ekspedisi'] })

type FormData = z.infer<typeof schema>

interface Donation {
  id: number
  nama_sepatu: string
  ukuran: string
  kondisi: number
  harga: number | null
  foto_url: string | null
  status: string
  catatan_admin: string | null
  created_at: string
}

type View = 'list' | 'form'

function formatRupiah(value: number | null): string {
  if (!value) return ''
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
  }).format(value)
}

export default function DonasiPage() {
  const [view, setView] = useState<View>('list')
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fotoModal, setFotoModal] = useState<string | null>(null)

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { metode_pengiriman: 'ekspedisi', kondisi: 80 },
  })

  const metode = watch('metode_pengiriman')
  const kondisi = watch('kondisi')

  const fetchDonations = async () => {
    setLoading(true)
    try {
      const r = await api.get('/donations')
      setDonations(r.data.data.donations)
    } catch {
      toast.error('Gagal memuat donasi.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDonations() }, [])

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return
    setFile(accepted[0])
    setPreview(URL.createObjectURL(accepted[0]))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 1, maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error('File tidak valid. Maks 5MB.'),
  })

  const onSubmit = async (data: FormData) => {
    if (!file) return toast.error('Foto sepatu wajib di-upload.')
    const form = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== '') form.append(k, String(v))
    })
    form.append('foto_sepatu', file)
    try {
      await api.post('/donations', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Donasi berhasil dikirim! Terima kasih 🎉')
      reset()
      setFile(null)
      setPreview(null)
      setView('list')
      fetchDonations()
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal mengirim donasi.')
    }
  }

  // ── FORM VIEW ──────────────────────────────────────────────────────────
  if (view === 'form') {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => setView('list')} className="btn-ghost p-2">
            ←
          </button>
          <div>
            <h1 className="text-2xl font-bold text-earth-900">Form Donasi Sepatu</h1>
            <p className="text-earth-500 mt-0.5 text-sm">Isi detail sepatu yang ingin kamu donasikan.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Foto */}
          <div className="card p-6">
            <h3 className="font-semibold text-earth-900 mb-4">Foto Sepatu *</h3>
            {!preview ? (
              <div
                {...getRootProps()}
                className={cn(
                  'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all',
                  isDragActive ? 'border-brand-400 bg-brand-50' : 'border-earth-200 hover:border-brand-300'
                )}
              >
                <input {...getInputProps()} />
                <Upload className="h-8 w-8 text-earth-300 mx-auto mb-2" />
                <p className="text-sm text-earth-500">Drag & drop atau klik untuk upload</p>
                <p className="text-xs text-earth-300 mt-1">JPG, PNG, WebP · Maks 5MB</p>
              </div>
            ) : (
              <div className="relative">
                <div className="relative h-52 rounded-2xl overflow-hidden">
                  <Image src={preview} alt="Preview" fill className="object-cover" />
                </div>
                <button
                  type="button"
                  onClick={() => { setPreview(null); setFile(null) }}
                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Detail */}
          <div className="card p-6 space-y-5">
            <h3 className="font-semibold text-earth-900">Detail Sepatu</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Nama Sepatu *</label>
                <input {...register('nama_sepatu')} className="input" placeholder="cth: Nike Air Max 90" />
                {errors.nama_sepatu && <p className="error-text">{errors.nama_sepatu.message}</p>}
              </div>
              <div>
                <label className="label">Ukuran *</label>
                <input {...register('ukuran')} className="input" placeholder="cth: 41" />
                {errors.ukuran && <p className="error-text">{errors.ukuran.message}</p>}
              </div>
            </div>
            <div>
              <label className="label">Kondisi: {kondisi}%</label>
              <input {...register('kondisi')} type="range" min="1" max="100" className="w-full accent-brand-500" />
              <div className="flex justify-between text-xs text-earth-400 mt-1">
                <span>Perlu perbaikan</span><span>Sangat baik</span>
              </div>
            </div>
            <div>
              <label className="label">Deskripsi (opsional)</label>
              <textarea {...register('deskripsi')} className="input resize-none" rows={3}
                placeholder="Ceritakan kondisi sepatu ini..." />
            </div>
          </div>

          {/* Pengiriman */}
          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-earth-900">Metode Pengiriman</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { value: 'antar_langsung', label: 'Antar Langsung', desc: 'Antar ke gudang kami' },
                { value: 'ekspedisi', label: 'Via Ekspedisi', desc: 'Kirim lewat kurir' },
              ].map((opt) => (
                <label key={opt.value} className={cn(
                  'flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                  metode === opt.value ? 'border-brand-400 bg-brand-50' : 'border-earth-200'
                )}>
                  <input {...register('metode_pengiriman')} type="radio" value={opt.value} className="mt-0.5 accent-brand-500" />
                  <div>
                    <p className="font-medium text-earth-900 text-sm">{opt.label}</p>
                    <p className="text-xs text-earth-400">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {metode === 'ekspedisi' && (
              <div>
                <label className="label">Nama Ekspedisi *</label>
                <input {...register('nama_ekspedisi')} className="input" placeholder="cth: JNE, J&T, SiCepat" />
                {errors.nama_ekspedisi && <p className="error-text">{errors.nama_ekspedisi.message}</p>}
              </div>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 text-base">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim...</> : 'Kirim Donasi 🎁'}
          </button>
        </form>
      </div>
    )
  }

  // ── LIST VIEW ──────────────────────────────────────────────────────────
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
            <Package className="h-6 w-6 text-brand-500" /> Donasi Saya
          </h1>
          <p className="text-earth-500 mt-1">Pantau status donasi sepatu yang kamu kirim.</p>
        </div>
        <button onClick={() => setView('form')} className="btn-primary">
          <Plus className="h-4 w-4" /> Donasi Baru
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : donations.length === 0 ? (
        <div className="card p-16 text-center text-earth-400">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p className="font-medium">Belum ada donasi</p>
          <p className="text-sm mt-1">Yuk mulai donasi sepatu pertamamu!</p>
          <button onClick={() => setView('form')} className="btn-primary mt-4 text-sm">
            Donasi Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {donations.map((d) => {
            const st = statusLabel(d.status)
            const ko = kondisiLabel(d.kondisi)
            return (
              <div key={d.id} className="card p-5 flex gap-4">
                {/* Foto — klik untuk buka modal */}
                <div
                  className="h-20 w-20 rounded-xl overflow-hidden bg-earth-100 flex-shrink-0 cursor-zoom-in relative group"
                  onClick={() => d.foto_url && setFotoModal(d.foto_url)}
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
                      <Package className="h-8 w-8 text-earth-300" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-earth-900 truncate">{d.nama_sepatu}</h3>
                    <span className={`badge shrink-0 ${st.bg} ${st.color}`}>{st.label}</span>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-1 text-sm text-earth-500">
                    <span>Ukuran {d.ukuran}</span>
                    <span className={ko.color}>{ko.label}</span>
                    {d.harga && (
                      <span className="font-semibold text-brand-500">{formatRupiah(d.harga)}</span>
                    )}
                  </div>

                  {d.catatan_admin && (
                    <p className="mt-2 text-xs text-earth-500 bg-yellow-50 border border-yellow-100 rounded-lg px-3 py-2">
                      Catatan admin: {d.catatan_admin}
                    </p>
                  )}

                  <p className="text-xs text-earth-400 mt-2">{formatDate(d.created_at)}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal foto fullscreen */}
      {fotoModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setFotoModal(null)}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setFotoModal(null)}
              className="absolute -top-10 right-0 text-white hover:text-earth-300 transition"
            >
              <X className="h-8 w-8" />
            </button>
            <img
              src={fotoModal}
              alt="Detail foto sepatu"
              className="w-full object-contain rounded-2xl max-h-[85vh]"
            />
          </div>
        </div>
      )}
    </div>
  )
}