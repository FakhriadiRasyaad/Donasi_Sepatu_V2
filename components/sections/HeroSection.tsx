'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Heart, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HomepageContent } from '@/types'

interface HeroProps {
  content: HomepageContent | null
}

export default function HeroSection({ content }: HeroProps) {
  const images = content?.hero_images ?? []
  const [current, setCurrent] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const goTo = useCallback((idx: number) => {
    if (isAnimating || images.length === 0) return
    setIsAnimating(true)
    setCurrent(idx)
    setTimeout(() => setIsAnimating(false), 400)
  }, [isAnimating, images.length])

  const next = useCallback(() => goTo((current + 1) % Math.max(images.length, 1)), [current, goTo, images.length])
  const prev = useCallback(() => goTo((current - 1 + images.length) % Math.max(images.length, 1)), [current, goTo, images.length])

  // Auto-advance carousel
  useEffect(() => {
    if (images.length <= 1) return
    const id = setInterval(next, 4500)
    return () => clearInterval(id)
  }, [next, images.length])

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-earth-950 via-earth-900 to-brand-950 min-h-[92vh] flex items-center">

      {/* Background carousel images */}
      {images.length > 0 ? (
        images.map((img, i) => (
          <div
            key={img.key}
            className={cn(
              'absolute inset-0 transition-opacity duration-700',
              i === current ? 'opacity-30' : 'opacity-0'
            )}
          >
            <Image
              src={img.url}
              alt="Donasi sepatu"
              fill
              className="object-cover"
              priority={i === 0}
            />
          </div>
        ))
      ) : (
        // Placeholder pattern jika belum ada foto
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, #e3701c 0%, transparent 50%), radial-gradient(circle at 75% 75%, #d45712 0%, transparent 50%)' }}
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-earth-950/90 via-earth-950/60 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-2xl">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/20 border border-brand-500/30 px-4 py-1.5 text-sm text-brand-300 mb-6 animate-fade-up">
            <Heart className="h-3.5 w-3.5 fill-brand-400 text-brand-400" />
            Platform Donasi Sepatu Terpercaya
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight animate-fade-up [animation-delay:100ms] opacity-0">
            Satu Langkah untuk{' '}
            <span className="text-gradient">Seribu Harapan</span>
          </h1>

          <p className="mt-6 text-lg text-earth-300 leading-relaxed animate-fade-up [animation-delay:200ms] opacity-0">
            {content?.hero_subtitle ?? 'Setiap langkah kebaikan dimulai dari sini.'}
            <br />
            Donasikan sepatu layak pakaimu dan ubah hidup mereka yang membutuhkan.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap gap-4 animate-fade-up [animation-delay:300ms] opacity-0">
            <Link href="/auth/register" className="btn-primary px-7 py-3 text-base shadow-lg shadow-brand-900/40">
              Donasi Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/galeri" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-7 py-3 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-all">
              Lihat Galeri
            </Link>
          </div>

          {/* Stats */}
          {content?.statistik && (
            <div className="mt-14 flex flex-wrap gap-8 animate-fade-up [animation-delay:400ms] opacity-0">
              {[
                { num: content.statistik.total_donasi,     label: 'Total Donasi'    },
                { num: content.statistik.total_disalurkan, label: 'Telah Disalurkan' },
                { num: content.statistik.total_diterima,   label: 'Siap Disalurkan' },
              ].map(({ num, label }) => (
                <div key={label}>
                  <div className="text-3xl font-bold text-white">{num.toLocaleString('id-ID')}+</div>
                  <div className="text-sm text-earth-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Carousel controls */}
      {images.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all">
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  i === current ? 'w-6 bg-brand-400' : 'w-2 bg-white/30 hover:bg-white/50'
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
