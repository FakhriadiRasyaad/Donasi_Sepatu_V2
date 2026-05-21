import Image from 'next/image'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Package } from 'lucide-react'
import { statusLabel, kondisiLabel } from '@/lib/utils'

async function getDonations(page = 1) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api'}/content/homepage`,
      { next: { revalidate: 30 } }
    )
    if (!res.ok) return []
    const json = await res.json()
    return json.data?.display_sepatu ?? []
  } catch { return [] }
}

export default async function GaleriPage() {
  const sepatu = await getDonations()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-stone-50">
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
              {sepatu.map((item: any) => {
                const st = statusLabel(item.status)
                const ko = kondisiLabel(item.kondisi)
                return (
                  <div key={item.id} className="card overflow-hidden group hover:shadow-lg transition-all hover:-translate-y-1">
                    <div className="relative h-44 bg-earth-100">
                      {item.foto_url
                        ? <Image src={item.foto_url} alt={item.nama_sepatu} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                        : <Package className="h-8 w-8 text-earth-300 absolute inset-0 m-auto" />}
                      <span className={`absolute top-2 right-2 badge ${st.bg} ${st.color} text-xs`}>{st.label}</span>
                    </div>
                    <div className="p-3">
                      <p className="font-semibold text-earth-900 text-sm truncate">{item.nama_sepatu}</p>
                      <div className="flex justify-between mt-1 text-xs text-earth-500">
                        <span>Size {item.ukuran}</span>
                        <span className={ko.color}>{item.kondisi}%</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
