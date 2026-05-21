'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Upload, Package, X, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { cn } from '@/lib/utils'

const schema = z.object({
  nama_sepatu:       z.string().min(1, 'Nama sepatu wajib diisi'),
  ukuran:            z.string().regex(/^\d{1,3}(\.\d)?$/, 'Format ukuran tidak valid (contoh: 40, 41.5)'),
  kondisi:           z.coerce.number().min(1).max(100),
  deskripsi:         z.string().optional(),
  metode_pengiriman: z.enum(['antar_langsung', 'ekspedisi']),
  nama_ekspedisi:    z.string().optional(),
}).refine((d) => {
  if (d.metode_pengiriman === 'ekspedisi' && !d.nama_ekspedisi) return false
  return true
}, { message: 'Nama ekspedisi wajib diisi', path: ['nama_ekspedisi'] })

type FormData = z.infer<typeof schema>

export default function DonasiPage() {
  const [preview,  setPreview]  = useState<string | null>(null)
  const [file,     setFile]     = useState<File | null>(null)
  const [success,  setSuccess]  = useState(false)

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { metode_pengiriman: 'ekspedisi', kondisi: 80 },
  })

  const metode  = watch('metode_pengiriman')
  const kondisi = watch('kondisi')

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return
    setFile(accepted[0])
    setPreview(URL.createObjectURL(accepted[0]))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error('File tidak valid. Maks 5MB.'),
  })

  const onSubmit = async (data: FormData) => {
    if (!file) return toast.error('Foto sepatu wajib di-upload.')
    const form = new FormData()
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') form.append(k, String(v)) })
    form.append('foto_sepatu', file)

    try {
      await api.post('/donations', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setSuccess(true)
      reset()
      setFile(null)
      setPreview(null)
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal mengirim donasi.')
    }
  }

  if (success) {
    return (
      <div className="p-8 max-w-lg mx-auto flex flex-col items-center text-center pt-20">
        <CheckCircle className="h-20 w-20 text-green-500 mb-5" />
        <h2 className="text-2xl font-bold text-earth-900 mb-2">Donasi Berhasil Dikirim!</h2>
        <p className="text-earth-500 mb-6">Terima kasih atas kebaikanmu. Tim kami akan segera memverifikasi donasi kamu.</p>
        <div className="flex gap-3">
          <button onClick={() => setSuccess(false)} className="btn-primary">Donasi Lagi</button>
          <a href="/dashboard/donasi" className="btn-secondary">Lihat Status</a>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
          <Package className="h-6 w-6 text-brand-500" /> Form Donasi Sepatu
        </h1>
        <p className="text-earth-500 mt-1">Isi detail sepatu yang ingin kamu donasikan.</p>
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
              <button type="button" onClick={() => { setPreview(null); setFile(null) }}
                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Detail sepatu */}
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
            {errors.kondisi && <p className="error-text">{errors.kondisi.message}</p>}
          </div>

          <div>
            <label className="label">Deskripsi (opsional)</label>
            <textarea {...register('deskripsi')} className="input resize-none" rows={3} placeholder="Ceritakan kondisi dan histori sepatu ini..." />
          </div>
        </div>

        {/* Pengiriman */}
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-earth-900">Metode Pengiriman</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { value: 'antar_langsung', label: 'Antar Langsung', desc: 'Antar ke gudang kami' },
              { value: 'ekspedisi',      label: 'Via Ekspedisi',  desc: 'Kirim lewat kurir' },
            ].map((opt) => (
              <label key={opt.value} className={cn(
                'flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                metode === opt.value ? 'border-brand-400 bg-brand-50' : 'border-earth-200 hover:border-earth-300'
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
