'use client'

import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { LayoutGrid, Save, Upload, X, Loader2, ImageIcon, Type, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { cn } from '@/lib/utils'

interface Content {
    id: number
    key_name: string
    label: string
    type: 'text' | 'image' | 'json'
    value_text: string | null
    preview_url: string | null
    is_active: boolean
    sort_order: number
}

export default function AdminKontenPage() {
    const [contents, setContents] = useState<Content[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState<string | null>(null)
    const [edits, setEdits] = useState<Record<string, string>>({})
    const [uploadKey, setUploadKey] = useState<string | null>(null)
    const [uploadFile, setUploadFile] = useState<File | null>(null)
    const [uploadPreview, setUploadPreview] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)

    const fetchContents = async () => {
        setLoading(true)
        try {
            const r = await api.get('/admin/content')
            setContents(r.data.data.contents)
        } catch {
            toast.error('Gagal memuat konten.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchContents() }, [])

    const handleTextSave = async (keyName: string) => {
        setSaving(keyName)
        try {
            await api.put(`/admin/content/${keyName}`, { value_text: edits[keyName] })
            toast.success('Konten berhasil disimpan!')
            fetchContents()
            setEdits((prev) => {
                const n = { ...prev }
                delete n[keyName]
                return n
            })
        } catch {
            toast.error('Gagal menyimpan.')
        } finally {
            setSaving(null)
        }
    }

    const onDrop = useCallback((accepted: File[]) => {
        if (!accepted.length) return
        setUploadFile(accepted[0])
        setUploadPreview(URL.createObjectURL(accepted[0]))
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxFiles: 1,
        maxSize: 5 * 1024 * 1024,
        onDropRejected: () => toast.error('Maks 5MB, format JPG/PNG/WebP.'),
    })

    const handleImageUpload = async () => {
        if (!uploadFile || !uploadKey) return
        setUploading(true)
        const form = new FormData()
        form.append('key_name', uploadKey)
        form.append('gambar', uploadFile)
        try {
            await api.post('/admin/content/image', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            toast.success('Gambar berhasil diupload!')
            setUploadKey(null)
            setUploadFile(null)
            setUploadPreview(null)
            fetchContents()
        } catch {
            toast.error('Gagal upload gambar.')
        } finally {
            setUploading(false)
        }
    }

    const textContents = contents.filter((c) => c.type === 'text')
    const imageContents = contents.filter((c) => c.type === 'image')

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-96">
                <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
            </div>
        )
    }

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
                    <LayoutGrid className="h-6 w-6 text-brand-500" /> CMS Konten Halaman Utama
                </h1>
                <p className="text-earth-500 mt-1">
                    Edit teks dan gambar yang tampil di halaman depan website.
                </p>
            </div>

            {/* Teks konten */}
            <div className="mb-10">
                <h2 className="font-semibold text-earth-900 flex items-center gap-2 mb-4">
                    <Type className="h-4 w-4 text-earth-500" /> Teks & Konten
                </h2>
                <div className="space-y-4">
                    {textContents.map((c) => {
                        const isDirty = edits[c.key_name] !== undefined
                        const value = isDirty ? edits[c.key_name] : (c.value_text ?? '')
                        const isSaving = saving === c.key_name

                        return (
                            <div key={c.key_name} className="card p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <p className="font-semibold text-earth-900">{c.label}</p>
                                        <p className="text-xs text-earth-400 font-mono">{c.key_name}</p>
                                    </div>
                                    {isDirty && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() =>
                                                    setEdits((prev) => {
                                                        const n = { ...prev }
                                                        delete n[c.key_name]
                                                        return n
                                                    })
                                                }
                                                className="btn-ghost text-xs px-3 py-1.5 text-earth-400"
                                            >
                                                <RefreshCw className="h-3 w-3" /> Reset
                                            </button>
                                            <button
                                                onClick={() => handleTextSave(c.key_name)}
                                                disabled={isSaving}
                                                className="btn-primary text-xs px-4 py-1.5"
                                            >
                                                {isSaving ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    <Save className="h-3 w-3" />
                                                )}
                                                Simpan
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <textarea
                                    className={cn(
                                        'input resize-none text-sm',
                                        isDirty && 'border-brand-400 ring-2 ring-brand-100'
                                    )}
                                    rows={c.key_name.includes('misi') ? 5 : 3}
                                    value={value}
                                    placeholder={`Isi ${c.label}...`}
                                    onChange={(e) =>
                                        setEdits((prev) => ({ ...prev, [c.key_name]: e.target.value }))
                                    }
                                />
                                {isDirty && (
                                    <p className="text-xs text-brand-500 mt-1.5">
                                        Ada perubahan yang belum disimpan
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Hero images */}
            <div>
                <h2 className="font-semibold text-earth-900 flex items-center gap-2 mb-4">
                    <ImageIcon className="h-4 w-4 text-earth-500" /> Foto Hero Carousel
                </h2>
                <p className="text-sm text-earth-400 mb-5">
                    Foto ini tampil sebagai background carousel di halaman utama. Rekomendasi: 1920x1080px.
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                    {imageContents.map((c) => (
                        <div key={c.key_name} className="card overflow-hidden">
                            <div className="relative h-40 bg-earth-100">
                                {c.preview_url ? (
                                    <Image src={c.preview_url} alt={c.label} fill className="object-cover" />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-earth-300">
                                        <ImageIcon className="h-8 w-8 mb-1" />
                                        <p className="text-xs">Belum ada foto</p>
                                    </div>
                                )}
                            </div>
                            <div className="p-4">
                                <p className="font-medium text-earth-900 text-sm">{c.label}</p>
                                <p className="text-xs text-earth-400 font-mono mb-3">{c.key_name}</p>
                                <button
                                    onClick={() => {
                                        setUploadKey(c.key_name)
                                        setUploadFile(null)
                                        setUploadPreview(null)
                                    }}
                                    className="btn-secondary w-full text-xs py-2"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    {c.preview_url ? 'Ganti Foto' : 'Upload Foto'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal upload */}
            {uploadKey && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="font-bold text-earth-900">
                                Upload Foto — {contents.find((c) => c.key_name === uploadKey)?.label}
                            </h3>
                            <button
                                onClick={() => {
                                    setUploadKey(null)
                                    setUploadFile(null)
                                    setUploadPreview(null)
                                }}
                                className="text-earth-400 hover:text-earth-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {!uploadPreview ? (
                            <div
                                {...getRootProps()}
                                className={cn(
                                    'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
                                    isDragActive
                                        ? 'border-brand-400 bg-brand-50'
                                        : 'border-earth-200 hover:border-brand-300'
                                )}
                            >
                                <input {...getInputProps()} />
                                <Upload className="h-8 w-8 text-earth-300 mx-auto mb-2" />
                                <p className="text-sm text-earth-500">Drag & drop atau klik untuk pilih foto</p>
                                <p className="text-xs text-earth-300 mt-1">JPG, PNG, WebP · Maks 5MB</p>
                            </div>
                        ) : (
                            <div className="relative">
                                <div className="relative h-48 rounded-xl overflow-hidden">
                                    <Image src={uploadPreview} alt="Preview" fill className="object-cover" />
                                </div>
                                <button
                                    onClick={() => { setUploadFile(null); setUploadPreview(null) }}
                                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}

                        <div className="flex gap-3 mt-5">
                            <button
                                onClick={() => {
                                    setUploadKey(null)
                                    setUploadFile(null)
                                    setUploadPreview(null)
                                }}
                                className="btn-secondary flex-1"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleImageUpload}
                                disabled={!uploadFile || uploading}
                                className="btn-primary flex-1"
                            >
                                {uploading ? (
                                    <><Loader2 className="h-4 w-4 animate-spin" /> Mengupload...</>
                                ) : (
                                    'Upload Sekarang'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}