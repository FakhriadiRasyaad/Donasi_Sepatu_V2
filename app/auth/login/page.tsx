'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ShoppingBag, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { useAuthStore } from '@/store/auth'

const schema = z.object({
  email:    z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Password tidak boleh kosong'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const router   = useRouter()
  const setAuth  = useAuthStore((s) => s.setAuth)
  const [showPw, setShowPw] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      const res = await api.post('/auth/login', data)
      const { token, user } = res.data.data
      setAuth(token, user)
      toast.success(`Selamat datang kembali, ${user.nama}!`)
      router.push(user.role === 'admin' ? '/admin/dashboard' : '/dashboard')
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Login gagal. Coba lagi.'
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors?.email) toast.error(fieldErrors.email[0])
      else toast.error(msg)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — dekoratif */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-earth-950 via-earth-900 to-brand-900 flex-col items-center justify-center p-12 text-white">
        <ShoppingBag className="h-16 w-16 text-brand-400 mb-6" />
        <h1 className="font-display text-4xl font-bold mb-4 text-center">
          Selamat Datang Kembali
        </h1>
        <p className="text-earth-300 text-center text-lg leading-relaxed max-w-sm">
          Masuk dan lanjutkan perjalanan kebaikanmu. Setiap donasi membawa perubahan nyata.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-stone-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-earth-900 text-xl">
              Sepatu<span className="text-brand-500">Donasi</span>
            </span>
          </div>

          <div className="card p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-earth-900 mb-1">Masuk</h2>
            <p className="text-earth-500 text-sm mb-8">
              Belum punya akun?{' '}
              <Link href="/auth/register" className="text-brand-500 font-medium hover:underline">
                Daftar gratis
              </Link>
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="label">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="nama@email.com"
                  className="input"
                  autoComplete="email"
                />
                {errors.email && <p className="error-text">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPw ? 'text' : 'password'}
                    placeholder="Masukkan password"
                    className="input pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-700"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3"
              >
                {isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</>
                ) : 'Masuk'}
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
