'use client'

import { useEffect, useState } from 'react'
import { useParams, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, User, Tag, Loader2, BookOpen } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import api from '@/lib/api'

interface Article {
  id: number
  judul: string
  slug: string
  foto_url: string | null
  ringkasan: string | null
  konten: string
  kategori: string
  author: string | null
  published_at: string | null
}

function formatTanggal(value: string | null): string {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export default function ArtikelDetailPage() {
  const params = useParams()
  const slug = params?.slug as string
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound404, setNotFound404] = useState(false)

  useEffect(() => {
    if (!slug) return
    api.get(`/articles/${slug}`)
      .then((r) => setArticle(r.data.data.article))
      .catch(() => setNotFound404(true))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </main>
        <Footer />
      </div>
    )
  }

  if (notFound404 || !article) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-earth-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-earth-900">Artikel tidak ditemukan</h1>
            <Link href="/artikel" className="mt-4 inline-block text-brand-500 hover:underline">
              Kembali ke Artikel
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const paragraphs = article.konten.split('\n\n').filter(Boolean)

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-stone-50">

        {/* Hero foto */}
        {article.foto_url && (
          <div className="relative h-[380px] w-full bg-earth-900 overflow-hidden">
            <img
              src={article.foto_url}
              alt={article.judul}
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-earth-950/80 to-transparent" />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">

          {/* Back */}
          <Link
            href="/artikel"
            className="inline-flex items-center gap-2 text-sm text-earth-500 hover:text-brand-500 transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Artikel
          </Link>

          {/* Header */}
          <div className="mb-8">
            <span className="badge bg-brand-100 text-brand-700 capitalize inline-flex items-center gap-1 mb-4">
              <Tag className="h-3 w-3" /> {article.kategori}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-earth-900 leading-tight mb-4">
              {article.judul}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-earth-400 pb-6 border-b border-earth-200">
              {article.author && (
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4" /> {article.author}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" /> {formatTanggal(article.published_at)}
              </span>
            </div>
          </div>

          {/* Ringkasan */}
          {article.ringkasan && (
            <div className="mb-8 p-5 rounded-2xl bg-brand-50 border-l-4 border-brand-400">
              <p className="text-earth-700 leading-relaxed font-medium italic">
                {article.ringkasan}
              </p>
            </div>
          )}

          {/* Konten */}
          <div className="space-y-5">
            {paragraphs.map((para, i) => {
              if (para.startsWith('# ')) {
                return (
                  <h1 key={i} className="font-display text-3xl font-bold text-earth-900 mt-8 mb-3">
                    {para.replace('# ', '')}
                  </h1>
                )
              }
              if (para.startsWith('## ')) {
                return (
                  <h2 key={i} className="font-display text-2xl font-bold text-earth-900 mt-6 mb-3">
                    {para.replace('## ', '')}
                  </h2>
                )
              }
              if (para.startsWith('- ')) {
                const items = para.split('\n').filter((l) => l.startsWith('- '))
                return (
                  <ul key={i} className="space-y-2 pl-4">
                    {items.map((item, j) => (
                      <li key={j} className="flex gap-2 text-earth-700 leading-relaxed">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brand-500 flex-shrink-0" />
                        {item.replace('- ', '')}
                      </li>
                    ))}
                  </ul>
                )
              }
              return (
                <p key={i} className="text-earth-700 leading-relaxed text-[17px]">
                  {para}
                </p>
              )
            })}
          </div>

          {/* Footer artikel */}
          <div className="mt-12 pt-8 border-t border-earth-200 flex items-center justify-between">
            <Link href="/artikel" className="btn-secondary text-sm">
              <ArrowLeft className="h-4 w-4" /> Artikel Lainnya
            </Link>
            <Link href="/auth/register" className="btn-primary text-sm">
              Ikut Donasi Sekarang
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}