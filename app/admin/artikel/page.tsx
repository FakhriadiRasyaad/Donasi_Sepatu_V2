'use client'

import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { BookOpen, Plus, Edit, Trash2, Eye, Loader2, X, Upload, Search, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { formatDate, cn } from '@/lib/utils'

interface Article {
  id: number
  judul: string
  slug: string
  foto_url: string | null
  ringkasan: string | null
  kategori: string
  status: 'draft' | 'published'
  author: string
  published_at: string | null
  created_at: string
}

type View = 'list' | 'form'

export default function AdminArtikelPage() {
  const [view, setView] = useState<View>('list')
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [judul, setJudul] = useState('')
  const [ringkasan, setRingkasan] = useState('')
  const [konten, setKonten] = useState('')
  const [kategori, setKategori] = useState('umum')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const r = await api.get(`/admin/articles?${params}`)
      setArticles(r.data.data.articles)
    } catch {
      toast.error('Gagal memuat artikel.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchArticles() }, [search])

  const resetForm = () => {
    setJudul('')
    setRingkasan('')
    setKonten('')
    setKategori('umum')
    setStatus('draft')
    setPreview(null)
    setFile(null)
    setEditId(null)
  }

  const openCreate = () => {
    resetForm()
    setView('form')
  }

  const openEdit = async (id: number) => {
    try {
      const r = await api.get(`/admin/articles/${id}`)
      const a = r.data.data.article
      setEditId(id)
      setJudul(a.judul)
      setRingkasan(a.ringkasan ?? '')
      setKonten(a.konten)
      setKategori(a.kategori)
      setStatus(a.status)
      setPreview(a.foto_url ?? null)
      setFile(null)
      setView('form')
    } catch {
      toast.error('Gagal memuat artikel.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus artikel ini?')) return
    try {
      await api.delete(`/admin/articles/${id}`)
      toast.success('Artikel dihapus.')
      fetchArticles()
    } catch {
      toast.error('Gagal menghapus.')
    }
  }

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return
    setFile(accepted[0])
    setPreview(URL.createObjectURL(accepted[0]))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error('File tidak valid. Maks 5MB.'),
  })

  const handleSave = async () => {
    if (!judul.trim()) return toast.error('Judul tidak boleh kosong.')
    if (!konten.trim()) return toast.error('Konten tidak boleh kosong.')
    setSaving(true)
    const form = new FormData()
    form.append('judul', judul)
    form.append('ringkasan', ringkasan)
    form.append('konten', konten)
    form.append('kategori', kategori)
    form.append('status', status)
    if (file) form.append('foto', file)
    try {
      if (editId) {
        await api.post(`/admin/articles/${editId}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        toast.success('Artikel berhasil diperbarui!')
      } else {
        await api.post('/admin/articles', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        toast.success('Artikel berhasil dibuat!')
      }
      resetForm()
      setView('list')
      fetchArticles()
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal menyimpan artikel.')
    } finally {
      setSaving(false)
    }
  }

  if (view === 'form') {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => { setView('list'); resetForm() }}
            className="btn-ghost p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-earth-900">
              {editId ? 'Edit Artikel' : 'Tulis Artikel Baru'}
            </h1>
            <p className="text-earth-500 text-sm mt-0.5">
              Isi form di bawah lalu simpan sebagai draft atau langsung publish.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-earth-900 mb-4">Foto Artikel</h3>
            {!preview ? (
              <div
                {...getRootProps()}
                className={cn(
                  'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
                  isDragActive
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-earth-200 hover:border-brand-300'
                )}
              >
                <input {...getInputProps()} />
                <Upload className="h-8 w-8 text-earth-300 mx-auto mb-2" />
                <p className="text-sm text-earth-500">Drag & drop atau klik untuk upload foto</p>
                <p className="text-xs text-earth-300 mt-1">JPG, PNG, WebP · Maks 5MB</p>
              </div>
            ) : (
              <div className="relative">
                <div className="relative h-52 rounded-2xl overflow-hidden">
                  <Image src={preview} alt="Preview" fill className="object-cover" />
                </div>
                <button
                  onClick={() => { setPreview(null); setFile(null) }}
                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="card p-6 space-y-5">
            <h3 className="font-semibold text-earth-900">Informasi Artikel</h3>
            <div>
              <label className="label">Judul Artikel *</label>
              <input
                className="input text-lg font-medium"
                placeholder="Tulis judul artikel yang menarik..."
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Kategori</label>
                <select className="input" value={kategori} onChange={(e) => setKategori(e.target.value)}>
                  <option value="umum">Umum</option>
                  <option value="tips">Tips & Trik</option>
                  <option value="cerita">Cerita Inspiratif</option>
                  <option value="berita">Berita & Update</option>
                  <option value="panduan">Panduan Donasi</option>
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  className="input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                >
                  <option value="draft">Draft (belum publik)</option>
                  <option value="published">Published (publik)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">
                Ringkasan{' '}
                <span className="text-earth-400 text-xs">(opsional)</span>
              </label>
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="Tulis ringkasan singkat artikel ini..."
                value={ringkasan}
                onChange={(e) => setRingkasan(e.target.value)}
                maxLength={500}
              />
              <p className="text-xs text-earth-400 text-right mt-1">{ringkasan.length}/500</p>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-earth-900">Konten Artikel *</h3>
              <p className="text-xs text-earth-400">
                Gunakan # heading, ## subheading, - list
              </p>
            </div>
            <textarea
              className="input resize-none font-mono text-sm leading-relaxed"
              rows={20}
              placeholder="# Judul Besar&#10;&#10;Tulis paragraf pertama..."
              value={konten}
              onChange={(e) => setKonten(e.target.value)}
            />
            <p className="text-xs text-earth-400 mt-2">{konten.length} karakter</p>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => { setView('list'); resetForm() }}
              className="btn-secondary"
            >
              Batal
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary px-8">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Menyimpan...
                </>
              ) : editId ? 'Perbarui Artikel' : 'Simpan Artikel'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-brand-500" /> Manajemen Artikel
          </h1>
          <p className="text-earth-500 mt-1">
            Buat dan kelola artikel yang tampil di halaman publik.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Tulis Artikel
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-earth-400" />
        <input
          className="input pl-9"
          placeholder="Cari judul artikel..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : articles.length === 0 ? (
        <div className="card p-16 text-center text-earth-400">
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p>Belum ada artikel. Tulis artikel pertamamu!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div
              key={article.id}
              className="card p-5 flex items-center gap-4 hover:shadow-sm transition-shadow"
            >
              <div className="h-16 w-16 rounded-xl overflow-hidden bg-earth-100 flex-shrink-0">
                {article.foto_url ? (
                  <Image
                    src={article.foto_url}
                    alt={article.judul}
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-earth-300" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={cn(
                      'badge text-xs',
                      article.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-earth-100 text-earth-600'
                    )}
                  >
                    {article.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <span className="badge bg-brand-50 text-brand-600 capitalize text-xs">
                    {article.kategori}
                  </span>
                </div>
                <h3 className="font-semibold text-earth-900 truncate">{article.judul}</h3>
                <p className="text-xs text-earth-400 mt-0.5">
                  {article.author} · {formatDate(article.published_at ?? article.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {article.status === 'published' && (
                  <a
                    href={`/artikel/${article.slug}`}
                    target="_blank"
                    className="btn-ghost p-2 text-earth-400 hover:text-brand-500"
                    title="Lihat artikel"
                  >
                    <Eye className="h-4 w-4" />
                  </a>
                )}
                <button
                  onClick={() => openEdit(article.id)}
                  className="btn-ghost p-2 text-earth-400 hover:text-blue-500"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(article.id)}
                  className="btn-ghost p-2 text-earth-400 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}