import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Package } from 'lucide-react'
import { statusLabel, kondisiLabel } from '@/lib/utils'
import type { Donation } from '@/types'

interface Props {
  sepatu: Donation[]
}

export default function DisplaySepatuSection({ sepatu }: Props) {
  return (
    <section id="donasi" className="py-24 bg-stone-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-brand-500 font-semibold text-sm uppercase tracking-widest mb-3">Galeri Terbaru</p>
            <h2 className="section-title">Sepatu yang Telah Didonasikan</h2>
            <p className="section-subtitle">Setiap pasang sepatu membawa langkah baru bagi penerimanya.</p>
          </div>
          <Link href="/galeri" className="btn-secondary shrink-0">
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {sepatu.length === 0 ? (
          <div className="text-center py-20 text-earth-400">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada sepatu yang ditampilkan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sepatu.map((item, i) => {
              const status  = statusLabel(item.status)
              const kondisi = kondisiLabel(item.kondisi)
              return (
                <div
                  key={item.id}
                  className="card overflow-hidden group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {/* Foto */}
                  <div className="relative h-52 bg-earth-100 overflow-hidden">
                    {item.foto_url ? (
                      <Image
                        src={item.foto_url}
                        alt={item.nama_sepatu}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Package className="h-10 w-10 text-earth-300" />
                      </div>
                    )}
                    {/* Status badge */}
                    <div className={`absolute top-3 right-3 badge ${status.bg} ${status.color}`}>
                      {status.label}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-earth-900 truncate">{item.nama_sepatu}</h3>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-earth-500">Ukuran {item.ukuran}</span>
                      <span className={`font-medium ${kondisi.color}`}>{kondisi.label}</span>
                    </div>
                    <div className="mt-3 h-1.5 rounded-full bg-earth-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all"
                        style={{ width: `${item.kondisi}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-earth-400 text-right">{item.kondisi}% kondisi</p>
                    {item.nama_donatur && (
                      <p className="mt-2 text-xs text-earth-400 truncate">
                        Dari: <span className="text-earth-600 font-medium">{item.nama_donatur}</span>
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
