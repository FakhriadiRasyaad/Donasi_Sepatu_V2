'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ShoppingBag, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { useAuthStore } from '@/store/auth'

const schema = z.object({
  nama:     z.string().min(2, 'Nama minimal 2 karakter').max(100),
  email:    z.string().email('Format email tidak valid'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .regex(/[A-Z]/, 'Harus ada minimal 1 huruf kapital')
    .regex(/[0-9]/, 'Harus ada minimal 1 angka'),
  confirm:  z.string(),
}).refine((d) => d.password === d.confirm, {
  message: 'Konfirmasi password tidak cocok',
  path: ['confirm'],
})
type FormData = z.infer<typeof schema>

const benefits = [
  'Check-in harian & kumpulkan streak',
  'Reward menarik setiap 7 hari',
  'Pantau status donasi real-time',
  'Bergabung dengan komunitas peduli',
]

export default function RegisterPage() {
  const router  = useRouter()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [showPw, setShowPw] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      const res = await api.post('/auth/register', {
        nama: data.nama, email: data.email, password: data.password,
      })
      const { token, user } = res.data.data
      setAuth(token, user)
      toast.success('Registrasi berhasil! Selamat datang 🎉')
      router.push('/dashboard')
    } catch (err: any) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors?.email) toast.error(fieldErrors.email[0])
      else toast.error(err.response?.data?.message ?? 'Registrasi gagal.')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-brand-600 to-brand-800 flex-col items-center justify-center p-12 text-white">
        <ShoppingBag className="h-14 w-14 text-brand-200 mb-6" />
        <h1 className="font-display text-3xl font-bold mb-4 text-center">
          Bergabung & Mulai Berbagi
        </h1>
        <p className="text-brand-100 text-center mb-8 leading-relaxed">
          Buat akun gratis dan mulai perjalanan donasi kamu hari ini.
        </p>
        <ul className="space-y-3 w-full max-w-xs">
          {benefits.map((b) => (
            <li key={b} className="flex items-center gap-3 text-sm text-brand-100">
              <CheckCircle className="h-4 w-4 text-brand-300 flex-shrink-0" />
              {b}
            </li>
          ))}
        </ul>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-stone-50 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-earth-900 text-xl">
              Sepatu<span className="text-brand-500">Donasi</span>
            </span>
          </div>

          <div className="card p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-earth-900 mb-1">Buat Akun</h2>
            <p className="text-earth-500 text-sm mb-8">
              Sudah punya akun?{' '}
              <Link href="/auth/login" className="text-brand-500 font-medium hover:underline">Masuk</Link>
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="label">Nama Lengkap</label>
                <input {...register('nama')} type="text" placeholder="Nama kamu" className="input" autoComplete="name" />
                {errors.nama && <p className="error-text">{errors.nama.message}</p>}
              </div>

              <div>
                <label className="label">Email</label>
                <input {...register('email')} type="email" placeholder="nama@email.com" className="input" autoComplete="email" />
                {errors.email && <p className="error-text">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Min. 8 karakter + huruf kapital + angka" className="input pr-10" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-700">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <div>
                <label className="label">Konfirmasi Password</label>
                <input {...register('confirm')} type={showPw ? 'text' : 'password'} placeholder="Ulangi password" className="input" autoComplete="new-password" />
                {errors.confirm && <p className="error-text">{errors.confirm.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Mendaftar...</> : 'Daftar Gratis'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-earth-400 mt-6">
            <Link href="/" className="hover:text-earth-600">← Kembali ke Beranda</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
