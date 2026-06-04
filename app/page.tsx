'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/sections/HeroSection'
import VisiMisiSection from '@/components/sections/VisiMisiSection'
import DisplaySepatuSection from '@/components/sections/DisplaySepatuSection'
import type { HomepageContent } from '@/types'
import api from '@/lib/api'
import Link from 'next/link'

export default function HomePage() {
  const [content, setContent] = useState<HomepageContent | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/content/homepage')
      .then((r) => setContent(r.data.data))
      .catch(() => setContent(null))
      .finally(() => setLoading(false))
  }, [])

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
        <section className="py-20 bg-gradient-to-br from-brand-600 to-brand-800">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Siap Berbagi Kebaikan?
            </h2>
            <p className="text-brand-200 mb-8 text-lg">
              Daftar sekarang, upload foto sepatu kamu setiap hari, dan dapatkan reward menarik!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-400 px-8 py-3 font-semibold text-earth-950 shadow-lg hover:bg-accent-300 transition-colors"
              >
                Mulai Donasi
              </Link>
              <Link
                href="/galeri"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-white/50 px-8 py-3 font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Lihat Galeri
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}