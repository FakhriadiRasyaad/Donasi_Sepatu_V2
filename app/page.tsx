import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/sections/HeroSection'
import VisiMisiSection from '@/components/sections/VisiMisiSection'
import DisplaySepatuSection from '@/components/sections/DisplaySepatuSection'
import type { HomepageContent } from '@/types'

async function getHomepageContent(): Promise<HomepageContent | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api'}/content/homepage`,
      { next: { revalidate: 60 } }           // ISR — revalidate tiap 60 detik
    )
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch {
    return null
  }
}

export default async function HomePage() {
  const content = await getHomepageContent()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <HeroSection content={content} />
        <VisiMisiSection
          visi={content?.visi ?? null}
          misi={content?.misi ?? null}
        />
        <DisplaySepatuSection sepatu={content?.display_sepatu ?? []} />

        {/* CTA Banner */}
        <section className="py-20 bg-gradient-to-br from-brand-500 to-brand-700">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Siap Berbagi Kebaikan?
            </h2>
            <p className="text-brand-100 mb-8 text-lg">
              Daftar sekarang, upload foto sepatu kamu setiap hari, dan dapatkan reward menarik!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/auth/register" className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 font-semibold text-brand-600 shadow-lg hover:bg-brand-50 transition-colors">
                Mulai Donasi
              </a>
              <a href="/galeri" className="inline-flex items-center gap-2 rounded-xl border-2 border-white/50 px-8 py-3 font-semibold text-white hover:bg-white/10 transition-colors">
                Lihat Galeri
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
