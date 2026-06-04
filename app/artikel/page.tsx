'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Calendar, ArrowRight, Loader2, X, BookOpen } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import api from '@/lib/api'
import { cn } from '@/lib/utils'

interface Article {
  id: number
  judul: string
  slug: string
  foto_url: string | null
  ringkasan: string | null
  kategori: string
  author: string | null
  published_at: string | null
}

interface Pagination {
  total: number
  per_page: number
  current_page: number
  last_page: number
}

function formatTanggal(value: string | null): string {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

const KATEGORI_OPTIONS = ['umum', 'tips', 'cerita', 'berita', 'panduan']

export default function ArtikelPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [kategori, setKategori] = useState('')
  const [page, setPage] = useState(1)

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), per_page: '9' })
      if (search) params.set('search', search)
      if (kategori) params.set('kategori', kategori)
      const r = await api.get(`/articles?${params}`)
      setArticles(r.data.data.articles)
      setPagination(r.data.data.pagination)
    } catch {
      setArticles([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchArticles() }, [page, search, kategori])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const resetSearch = () => {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-stone-50">

        {/* Hero */}
        <section className="bg-brand-800 text-stone-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand-400">
              Blog & Cerita
            </p>
            <h1 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
              Artikel Sepatu Donasi
            </h1>
            <p className="mt-4 max-w-2xl text-earth-300">
              Cerita, kabar, dan wawasan seputar gerakan donasi sepatu untuk mereka yang membutuhkan.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 py-10">

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-earth-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari artikel..."
                className="input pl-12 pr-28 py-3"
              />
              {search && (
                <button
                  type="button"
                  onClick={resetSearch}
                  className="absolute right-24 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-accent-400 px-4 py-1.5 text-sm font-medium text-earth-950 hover:bg-accent-500 transition"
              >
                Cari
              </button>
            </div>
          </form>

          {/* Filter kategori */}
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              onClick={() => { setKategori(''); setPage(1) }}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition',
                kategori === '' ? 'bg-brand-600 text-white' : 'bg-earth-100 text-earth-600 hover:bg-earth-200'
              )}
            >
              Semua
            </button>
            {KATEGORI_OPTIONS.map((k) => (
              <button
                key={k}
                onClick={() => { setKategori(kategori === k ? '' : k); setPage(1) }}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-medium capitalize transition',
                  kategori === k ? 'bg-brand-600 text-white' : 'bg-earth-100 text-earth-600 hover:bg-earth-200'
                )}
              >
                {k}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
            </div>
          )}

          {/* Empty */}
          {!loading && articles.length === 0 && (
            <div className="card p-16 text-center text-earth-400">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-earth-900">Belum ada artikel</p>
              <p className="mt-1 text-sm">
                {search || kategori ? 'Coba ubah kata kunci atau filter.' : 'Artikel akan segera hadir!'}
              </p>
            </div>
          )}

          {/* Grid */}
          {!loading && articles.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/artikel/${article.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-earth-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-video overflow-hidden bg-earth-100">
                    {article.foto_url ? (
                      <img
                        src={article.foto_url}
                        alt={article.judul}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <BookOpen className="h-10 w-10 text-earth-300" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="mb-2 w-fit rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600 capitalize">
                      {article.kategori}
                    </span>
                    <h2 className="font-display text-lg font-semibold leading-snug text-earth-900 group-hover:text-brand-600 line-clamp-2">
                      {article.judul}
                    </h2>
                    {article.ringkasan && (
                      <p className="mt-2 line-clamp-3 flex-1 text-sm text-earth-500">
                        {article.ringkasan}
                      </p>
                    )}
                    <div className="mt-4 flex items-center justify-between border-t border-earth-100 pt-3 text-xs text-earth-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatTanggal(article.published_at)}
                      </span>
                      {article.author && (
                        <span className="truncate max-w-[100px]">{article.author}</span>
                      )}
                    </div>
                    <span className="mt-3 flex items-center gap-1 text-sm font-medium text-brand-600">
                      Baca selengkapnya
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && pagination && pagination.last_page > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.current_page <= 1}
                className="rounded-lg border border-earth-200 bg-white px-4 py-2 text-sm font-medium text-earth-600 hover:bg-earth-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Sebelumnya
              </button>
              <span className="px-3 text-sm text-earth-600">
                {pagination.current_page} / {pagination.last_page}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={pagination.current_page >= pagination.last_page}
                className="rounded-lg border border-earth-200 bg-white px-4 py-2 text-sm font-medium text-earth-600 hover:bg-earth-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Berikutnya
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}