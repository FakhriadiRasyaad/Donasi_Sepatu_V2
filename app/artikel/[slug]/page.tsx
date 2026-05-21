// app/artikel/[slug]/page.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Calendar,
  Eye,
  User,
  ArrowLeft,
  Loader2,
  Tag as TagIcon,
} from 'lucide-react';
import { useArtikelStore } from '@/store/artikel';
import { storageUrl, ARTICLE_PLACEHOLDER } from '@/lib/image';

function formatTanggal(value: string | null): string {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ArtikelDetailPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';

  const {
    currentArticle,
    relatedArticles,
    loading,
    error,
    fetchArticleBySlug,
    clearCurrentArticle,
  } = useArtikelStore();

  useEffect(() => {
    if (slug) fetchArticleBySlug(slug);
    return () => clearCurrentArticle();
  }, [slug, fetchArticleBySlug, clearCurrentArticle]);

  // ── Loading ──────────────────────────────────────────────
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </main>
    );
  }

  // ── Error / not found ────────────────────────────────────
  if (error || !currentArticle) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 text-center">
        <p className="font-display text-2xl font-bold text-earth-900">
          Artikel tidak ditemukan
        </p>
        <p className="mt-2 text-earth-600">
          {error ?? 'Artikel yang kamu cari mungkin sudah dihapus.'}
        </p>
        <Link
          href="/artikel"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar artikel
        </Link>
      </main>
    );
  }

  const article = currentArticle;

  return (
    <main className="min-h-screen bg-stone-50 pb-16">
      {/* ── Featured image ─────────────────────────────────── */}
      <div className="relative h-64 w-full overflow-hidden bg-earth-100 sm:h-80 md:h-96">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={storageUrl(article.featured_image) ?? ARTICLE_PLACEHOLDER}
          alt={article.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-earth-900/70 to-transparent" />
      </div>

      <article className="mx-auto -mt-20 max-w-3xl px-4">
        <div className="rounded-xl border border-earth-200 bg-white p-6 sm:p-10">
          {/* Kembali */}
          <Link
            href="/artikel"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-earth-600 transition hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Semua artikel
          </Link>

          {/* Kategori */}
          {article.category && (
            <Link
              href={`/artikel?category=${article.category.slug}`}
              className="mb-3 inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 transition hover:bg-brand-500/20"
            >
              {article.category.name}
            </Link>
          )}

          {/* Judul */}
          <h1 className="font-display text-2xl font-bold leading-tight text-earth-900 sm:text-3xl md:text-4xl">
            {article.title}
          </h1>

          {/* Meta */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-earth-100 pb-6 text-sm text-earth-400">
            {article.user && (
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {article.user.name}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatTanggal(article.published_at)}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {article.views} kali dilihat
            </span>
          </div>

          {/* Excerpt */}
          {article.excerpt && (
            <p className="mt-6 text-lg italic leading-relaxed text-earth-600">
              {article.excerpt}
            </p>
          )}

          {/* Konten — HTML dari TipTap */}
          <div
            className="prose prose-stone mt-6 max-w-none prose-headings:font-display prose-headings:text-earth-900 prose-p:text-earth-600 prose-a:text-brand-600 prose-strong:text-earth-900 prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-earth-100 pt-6">
              <TagIcon className="h-4 w-4 text-earth-400" />
              {article.tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/artikel?tag=${tag.slug}`}
                  className="rounded-full bg-earth-100 px-3 py-1 text-xs font-medium text-earth-600 transition hover:bg-earth-200"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── Artikel terkait ──────────────────────────────── */}
        {relatedArticles.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 font-display text-xl font-bold text-earth-900">
              Artikel Terkait
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/artikel/${rel.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-earth-200 bg-white transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-video overflow-hidden bg-earth-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={storageUrl(rel.featured_image) ?? ARTICLE_PLACEHOLDER}
                      alt={rel.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 font-display text-sm font-semibold text-earth-900 group-hover:text-brand-600">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-earth-400">
                      {formatTanggal(rel.published_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
