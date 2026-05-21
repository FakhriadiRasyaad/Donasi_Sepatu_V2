// app/artikel/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, Calendar, Eye, ArrowRight, Loader2, X } from 'lucide-react';
import { useArtikelStore } from '@/store/artikel';
import { storageUrl, ARTICLE_PLACEHOLDER } from '@/lib/image';
import { cn } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

function formatTanggal(value: string | null): string {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ArtikelPage() {
  const {
    articles,
    pagination,
    categories,
    loading,
    error,
    fetchArticles,
    fetchCategories,
  } = useArtikelStore();

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [page, setPage] = useState(1);

  // Muat kategori sekali
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Muat artikel tiap kali filter berubah
  const load = useCallback(() => {
    fetchArticles({
      page,
      per_page: 9,
      search: activeSearch || undefined,
      category: activeCategory || undefined,
    });
  }, [fetchArticles, page, activeSearch, activeCategory]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const resetSearch = () => {
    setSearchInput('');
    setActiveSearch('');
    setPage(1);
  };

  const pickCategory = (slug: string) => {
    setPage(1);
    setActiveCategory((prev) => (prev === slug ? '' : slug));
  };

  return (
    <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="min-h-screen bg-stone-50">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="bg-earth-900 text-stone-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand-500">
            Blog & Cerita
          </p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
            Artikel Sepatu Donasi
          </h1>
          <p className="mt-4 max-w-2xl text-earth-200">
            Cerita, kabar, dan wawasan seputar gerakan donasi sepatu untuk
            mereka yang membutuhkan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10">
        {/* ── Pencarian ──────────────────────────────────────── */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-earth-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari artikel..."
              className="w-full rounded-xl border border-earth-200 bg-white py-3 pl-12 pr-28 text-earth-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
            {activeSearch && (
              <button
                type="button"
                onClick={resetSearch}
                className="absolute right-24 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-600"
                aria-label="Hapus pencarian"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-brand-500 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              Cari
            </button>
          </div>
        </form>

        {/* ── Filter kategori ────────────────────────────────── */}
        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              onClick={() => {
                setActiveCategory('');
                setPage(1);
              }}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition',
                activeCategory === ''
                  ? 'bg-earth-900 text-stone-50'
                  : 'bg-earth-100 text-earth-600 hover:bg-earth-200',
              )}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => pickCategory(cat.slug)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-medium transition',
                  activeCategory === cat.slug
                    ? 'bg-earth-900 text-stone-50'
                    : 'bg-earth-100 text-earth-600 hover:bg-earth-200',
                )}
              >
                {cat.name}
                {typeof cat.articles_count === 'number' && (
                  <span className="ml-1.5 text-xs opacity-70">
                    ({cat.articles_count})
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* ── State ──────────────────────────────────────────── */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="rounded-xl border border-earth-200 bg-white px-4 py-16 text-center">
            <p className="font-display text-lg font-semibold text-earth-900">
              Belum ada artikel
            </p>
            <p className="mt-1 text-earth-600">
              {activeSearch || activeCategory
                ? 'Coba ubah kata kunci atau filter kategori.'
                : 'Artikel akan segera hadir. Pantau terus ya!'}
            </p>
          </div>
        )}

        {/* ── Grid artikel ───────────────────────────────────── */}
        {!loading && !error && articles.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/artikel/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-earth-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-video overflow-hidden bg-earth-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={storageUrl(article.featured_image) ?? ARTICLE_PLACEHOLDER}
                    alt={article.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  {article.category && (
                    <span className="mb-2 w-fit rounded-full bg-brand-500/10 px-2.5 py-0.5 text-xs font-medium text-brand-600">
                      {article.category.name}
                    </span>
                  )}
                  <h2 className="font-display text-lg font-semibold leading-snug text-earth-900 group-hover:text-brand-600">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-earth-600">
                      {article.excerpt}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-earth-100 pt-3 text-xs text-earth-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatTanggal(article.published_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {article.views} kali dilihat
                    </span>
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

        {/* ── Pagination ─────────────────────────────────────── */}
        {!loading && pagination && pagination.last_page > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.current_page <= 1}
              className="rounded-lg border border-earth-200 bg-white px-4 py-2 text-sm font-medium text-earth-600 transition hover:bg-earth-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span className="px-3 text-sm text-earth-600">
              Halaman {pagination.current_page} dari {pagination.last_page}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={pagination.current_page >= pagination.last_page}
              className="rounded-lg border border-earth-200 bg-white px-4 py-2 text-sm font-medium text-earth-600 transition hover:bg-earth-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </main>
    <Footer/>
    </div>
  );
}
