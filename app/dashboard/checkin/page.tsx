'use client'

import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { Upload, CheckCircle, Camera, Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { cn } from '@/lib/utils'
import type { CheckinDay } from '@/types'

interface CheckinStatus {
  minggu_ke: number
  hari_selesai: number
  hari_target: number
  checked_today: boolean
  streak_done: boolean
  reward_claimed: boolean
  calendar: CheckinDay[]
}

const DAY_LABELS = ['Hari 1', 'Hari 2', 'Hari 3', 'Hari 4', 'Hari 5', 'Hari 6', 'Hari 7']

export default function CheckinPage() {
  const [status,    setStatus]    = useState<CheckinStatus | null>(null)
  const [preview,   setPreview]   = useState<string | null>(null)
  const [file,      setFile]      = useState<File | null>(null)
  const [loading,   setLoading]   = useState(true)
  const [submitting,setSubmitting]= useState(false)

  const fetchStatus = async () => {
    try {
      const r = await api.get('/checkin/status')
      setStatus(r.data.data)
    } catch { toast.error('Gagal memuat status check-in.') }
    finally   { setLoading(false) }
  }

  useEffect(() => { fetchStatus() }, [])

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return
    const f = accepted[0]
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error('File tidak valid. Maks 5MB, format JPG/PNG/WebP.'),
  })

  const handleSubmit = async () => {
    if (!file) return toast.error('Pilih foto sepatu terlebih dahulu.')
    if (status?.checked_today) return toast.error('Sudah check-in hari ini!')

    setSubmitting(true)
    const form = new FormData()
    form.append('foto_sepatu', file)

    try {
      const r = await api.post('/checkin', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success(r.data.message)
      setFile(null)
      setPreview(null)
      fetchStatus()
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Check-in gagal.')
    } finally {
      setSubmitting(false)
    }
  }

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
        <h1 className="text-2xl font-bold text-earth-900">Daily Check-in</h1>
        <p className="text-earth-500 mt-1">Upload foto sepatu kamu setiap hari untuk menjaga streak.</p>
      </div>

      {/* Kalender streak */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-earth-900">Minggu ke-{status?.minggu_ke}</h2>
          <span className="badge bg-brand-50 text-brand-600">
            {status?.hari_selesai}/{status?.hari_target} hari
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {status?.calendar.map((day) => (
            <div key={day.hari} className="flex flex-col items-center gap-1.5">
              <span className="text-xs text-earth-400">{DAY_LABELS[day.hari - 1]}</span>
              <div className={cn(
                'h-12 w-full rounded-xl flex items-center justify-center transition-all',
                day.done
                  ? 'bg-green-100 border-2 border-green-300'
                  : 'bg-earth-50 border-2 border-dashed border-earth-200'
              )}>
                {day.done
                  ? <CheckCircle className="h-5 w-5 text-green-500" />
                  : <span className="text-xs text-earth-300">{day.hari}</span>}
              </div>
            </div>
          ))}
        </div>

        {status?.streak_done && (
          <div className="mt-4 p-3 rounded-xl bg-brand-50 border border-brand-100 text-sm text-brand-700 text-center font-medium">
            🎉 Streak minggu ini selesai! {!status.reward_claimed && <a href="/dashboard/reward" className="underline ml-1">Klaim reward sekarang →</a>}
          </div>
        )}
      </div>

      {/* Upload area */}
      {!status?.checked_today ? (
        <div className="card p-6">
          <h3 className="font-semibold text-earth-900 mb-4 flex items-center gap-2">
            <Camera className="h-4 w-4 text-brand-500" />
            Upload Foto Sepatu Hari Ini
          </h3>

          {!preview ? (
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
                isDragActive
                  ? 'border-brand-400 bg-brand-50'
                  : 'border-earth-200 hover:border-brand-300 hover:bg-brand-50/50'
              )}
            >
              <input {...getInputProps()} />
              <Upload className="h-10 w-10 text-earth-300 mx-auto mb-3" />
              <p className="font-medium text-earth-600">
                {isDragActive ? 'Lepaskan foto di sini' : 'Drag & drop foto sepatu'}
              </p>
              <p className="text-sm text-earth-400 mt-1">atau klik untuk memilih file</p>
              <p className="text-xs text-earth-300 mt-3">JPG, PNG, WebP · Maks 5MB</p>
            </div>
          ) : (
            <div className="relative">
              <div className="relative h-64 rounded-2xl overflow-hidden">
                <Image src={preview} alt="Preview" fill className="object-cover" />
              </div>
              <button
                onClick={() => { setPreview(null); setFile(null) }}
                className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {file && (
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full mt-4 py-3">
              {submitting
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengupload...</>
                : <>Check-in Sekarang ✓</>}
            </button>
          )}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <CheckCircle className="h-14 w-14 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-earth-900">Sudah Check-in Hari Ini!</h3>
          <p className="text-earth-500 mt-1">Kembali lagi besok untuk melanjutkan streak kamu.</p>
        </div>
      )}
    </div>
  )
}
