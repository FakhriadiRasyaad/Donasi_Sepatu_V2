'use client'

import { useState } from 'react'
import Image from 'next/image'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Package, Search, X, DollarSign, CheckCircle } from 'lucide-react'
import { statusLabel, kondisiLabel } from '@/lib/utils'

interface Sepatu {
  id: number
  nama_sepatu: string
  ukuran: string
  kondisi: number
  harga: number | null
  foto_url: string | null
  foto_bukti_url?: string | null
  status: string
}

// Simple in-memory cache for donation data (1 minute TTL)
let _cachedDonations: Sepatu[] | null = null
let _cacheTimestamp = 0 // ms

async function getDonations(page = 1): Promise<Sepatu[]> {
  const now = Date.now()
  const TTL = 60 * 1000 // 60 seconds
  if (_cachedDonations && now - _cacheTimestamp < TTL) {
    return _cachedDonations
  }
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api'}/content/homepage`,
      { next: { revalidate: 30 } }
    )
    if (!res.ok) return []
    const json = await res.json()
    const data = json.data?.display_sepatu ?? []
    _cachedDonations = data
    _cacheTimestamp = now
    return data
  } catch {
    return []
  }
}

function formatRupiah(value: number | null): string {
  if (!value) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value)
}

function GaleriContent({ sepatu }: { sepatu: Sepatu[] }) {
  const [fotoModal, setFotoModal] = useState<Sepatu | null>(null)

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <p className="text-brand-500 font-semibold text-sm uppercase tracking-widest mb-2">Galeri</p>
          <h1 className="text-3xl font-bold font-display text-earth-900">Semua Sepatu Donasi</h1>
          <p className="text-earth-500 mt-2">Seluruh sepatu yang telah didonasikan dan siap disalurkan.</p>
        </div>

        {sepatu.length === 0 ? (
          <div className="card p-20 text-center text-earth-400">
            <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">Belum ada sepatu yang ditampilkan.</p>
            <p className="text-sm mt-1">Jadilah yang pertama berdonasi!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {sepatu.map((item) => {
              const st = statusLabel(item.status)
              const ko = kondisiLabel(item.kondisi)
              return (
                <div
                  key={item.id}
                  className="card overflow-hidden group hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer"
                  onClick={() => setFotoModal(item)}
                >
                  {/* Foto dengan click untuk modal */}
                  <div className="relative h-44 bg-earth-100">
                    {item.foto_url ? (
                      <>
                        <Image
                          src={item.foto_url}
                          alt={item.nama_sepatu}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {/* Icon yang muncul saat hover */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <Search className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </>
                    ) : (
                      <Package className="h-8 w-8 text-earth-300 absolute inset-0 m-auto" />
                    )}
                    <span className={`absolute top-2 right-2 badge ${st.bg} ${st.color} text-xs`}>
                      {st.label}
                    </span>
                  </div>

                  {/* Info card */}
                  <div className="p-4 space-y-3">
                    {/* Nama */}
                    <p className="font-semibold text-earth-900 text-sm truncate">
                      {item.nama_sepatu}
                    </p>

                    {/* Size dan Kondisi */}
                    <div className="flex justify-between text-xs text-earth-500">
                      <span>Size {item.ukuran}</span>
                      <span className={ko.color}>{item.kondisi}%</span>
                    </div>

                    {/* Harga - BARU! */}
                    <div className="pt-2 border-t border-earth-100">
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
                        <span className={`text-sm font-bold ${item.harga ? 'text-brand-500' : 'text-earth-400'
                          }`}>
                          {formatRupiah(item.harga)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal Detail Sepatu */}
      {fotoModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setFotoModal(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFotoModal(null)}
              className="absolute top-4 right-4 text-earth-400 hover:text-earth-900 transition-colors z-10 bg-white/80 rounded-full p-1"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="flex flex-col md:flex-row max-h-[90vh] overflow-y-auto">
              {/* Image Section */}
              <div className="w-full md:w-3/5 bg-earth-50 p-6 flex flex-col sm:flex-row items-center justify-center gap-6 overflow-x-auto">
                <div className="space-y-2 text-center w-full max-w-xs shrink-0">
                  <p className="text-sm font-medium text-earth-500">Before</p>
                  <div className="relative h-64 sm:h-80 w-full rounded-xl overflow-hidden bg-earth-200">
                    {fotoModal.foto_url ? (
                      <img src={fotoModal.foto_url} alt="Foto Donasi" className="w-full h-full object-cover" />
                    ) : (
                      <Package className="h-12 w-12 text-earth-400 absolute inset-0 m-auto" />
                    )}
                  </div>
                </div>

                {fotoModal.foto_bukti_url && (
                  <div className="space-y-2 text-center w-full max-w-xs shrink-0">
                    <p className="text-sm font-medium text-brand-600 flex items-center justify-center gap-1.5">
                      <CheckCircle className="h-4 w-4" /> After
                    </p>
                    <div className="relative h-64 sm:h-80 w-full rounded-xl overflow-hidden bg-brand-50 border-2 border-brand-200">
                      <img src={fotoModal.foto_bukti_url} alt="Bukti Diterima" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="w-full md:w-2/5 p-6 md:p-8 flex flex-col justify-center space-y-6 bg-white">
                <div>
                  <h3 className="text-2xl font-bold text-earth-900 font-display mb-2">{fotoModal.nama_sepatu}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${statusLabel(fotoModal.status).bg} ${statusLabel(fotoModal.status).color}`}>
                      {statusLabel(fotoModal.status).label}
                    </span>
                    <span className={kondisiLabel(fotoModal.kondisi).color + ' font-medium text-sm'}>
                      Kondisi {fotoModal.kondisi}%
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-earth-100">
                    <span className="text-earth-500">Ukuran</span>
                    <span className="font-semibold text-earth-900">{fotoModal.ukuran}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-earth-100">
                    <span className="text-earth-500">Status Donasi</span>
                    <span className="font-semibold text-earth-900 capitalize">{fotoModal.status}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-earth-100">
                    <span className="text-earth-500">Harga Jual</span>
                    <span className={`font-bold ${fotoModal.harga ? 'text-brand-500 text-lg' : 'text-earth-400'}`}>
                      {formatRupiah(fotoModal.harga)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default async function GaleriPage() {
  const sepatu = await getDonations()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-stone-50">
        <GaleriContent sepatu={sepatu} />
      </main>
      <Footer />
    </div>
  )
}