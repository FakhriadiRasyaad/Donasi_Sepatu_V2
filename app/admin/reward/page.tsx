'use client'

import { useEffect, useState } from 'react'
import { Gift, Plus, Edit, Trash2, Loader2, X, ToggleLeft, ToggleRight, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { cn, formatDate } from '@/lib/utils'
import Link from 'next/link'

interface Reward {
    id: number
    nama_reward: string
    jenis: string
    deskripsi: string
    kode_kupon: string | null
    nilai: string | null
    status_aktif: boolean
    minggu_ke: number
    berlaku_dari: string | null
    berlaku_sampai: string | null
    stok: number | null
    total_diklaim: number
}

const JENIS_OPTIONS = ['voucher', 'diskon', 'konsultasi', 'lainnya']

const emptyForm = {
    nama_reward: '',
    jenis: 'voucher',
    deskripsi: '',
    kode_kupon: '',
    nilai: '',
    status_aktif: true,
    berlaku_dari: '',
    berlaku_sampai: '',
    stok: '',
}

export default function AdminRewardPage() {
    const [rewards, setRewards] = useState<Reward[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editId, setEditId] = useState<number | null>(null)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({ ...emptyForm })

    const fetchRewards = async () => {
        setLoading(true)
        try {
            const r = await api.get('/admin/rewards')
            setRewards(r.data.data.rewards)
        } catch {
            toast.error('Gagal memuat reward.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchRewards() }, [])

    const openCreate = () => {
        setForm({ ...emptyForm })
        setEditId(null)
        setShowModal(true)
    }

    const openEdit = (r: Reward) => {
        setForm({
            nama_reward: r.nama_reward,
            jenis: r.jenis,
            deskripsi: r.deskripsi,
            kode_kupon: r.kode_kupon ?? '',
            nilai: r.nilai ?? '',
            status_aktif: r.status_aktif,
            berlaku_dari: r.berlaku_dari?.slice(0, 10) ?? '',
            berlaku_sampai: r.berlaku_sampai?.slice(0, 10) ?? '',
            stok: r.stok?.toString() ?? '',
        })
        setEditId(r.id)
        setShowModal(true)
    }

    const handleSave = async () => {
        if (!form.nama_reward.trim()) return toast.error('Nama reward wajib diisi.')
        if (!form.deskripsi.trim()) return toast.error('Deskripsi wajib diisi.')

        setSaving(true)
        const payload = {
            nama_reward: form.nama_reward,
            jenis: form.jenis,
            deskripsi: form.deskripsi,
            kode_kupon: form.kode_kupon || null,
            nilai: form.nilai || null,
            status_aktif: form.status_aktif,
            minggu_ke: 1,
            berlaku_dari: form.berlaku_dari || null,
            berlaku_sampai: form.berlaku_sampai || null,
            stok: form.stok ? parseInt(form.stok) : null,
        }

        try {
            if (editId) {
                await api.put(`/admin/rewards/${editId}`, payload)
                toast.success('Reward berhasil diperbarui!')
            } else {
                await api.post('/admin/rewards', payload)
                toast.success('Reward berhasil ditambahkan!')
            }
            setShowModal(false)
            fetchRewards()
        } catch (err: any) {
            toast.error(err.response?.data?.message ?? 'Gagal menyimpan.')
        } finally {
            setSaving(false)
        }
    }

    const handleToggle = async (r: Reward) => {
        try {
            await api.put(`/admin/rewards/${r.id}`, { status_aktif: !r.status_aktif })
            toast.success(`Reward "${r.nama_reward}" ${!r.status_aktif ? 'diaktifkan' : 'dinonaktifkan'}.`)
            fetchRewards()
        } catch {
            toast.error('Gagal mengubah status.')
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Yakin hapus reward ini?')) return
        try {
            await api.delete(`/admin/rewards/${id}`)
            toast.success('Reward dihapus.')
            fetchRewards()
        } catch {
            toast.error('Gagal menghapus.')
        }
    }

    const jenisColor: Record<string, string> = {
        voucher: 'bg-green-100 text-green-700',
        diskon: 'bg-blue-100 text-blue-700',
        konsultasi: 'bg-purple-100 text-purple-700',
        lainnya: 'bg-earth-100 text-earth-700',
    }

    const activeRewards = rewards.filter(r => r.status_aktif)
    const inactiveRewards = rewards.filter(r => !r.status_aktif)

    return (
        <div className="p-8 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
                    <Gift className="h-6 w-6 text-brand-500" /> Reward Manager
                </h1>
                <p className="text-earth-500 mt-1">
                    Kelola reward yang bisa diklaim user setelah streak 7 hari.
                </p>
            </div>
            <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> Tambah Reward
            </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-earth-200 mb-8">
            <Link
                href="/admin/reward"
                className="px-6 py-3 font-medium text-sm text-brand-600 border-b-2 border-brand-500"
            >
                Manajemen Reward
            </Link>
            <Link
                href="/admin/reward/klaim"
                className="px-6 py-3 font-medium text-sm text-earth-500 hover:text-earth-700 transition-colors border-b-2 border-transparent"
            >
                Riwayat Klaim
            </Link>
        </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
                </div>
            ) : (
                <>
                    {/* Reward Aktif */}
                    <div className="mb-8">
                        <h2 className="font-semibold text-earth-900 mb-3 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Reward Aktif ({activeRewards.length})
                            <span className="text-xs font-normal text-earth-400">— tampil ke user</span>
                        </h2>

                        {activeRewards.length === 0 ? (
                            <div className="card p-8 text-center border-2 border-dashed border-earth-200 text-earth-400">
                                <Gift className="h-10 w-10 mx-auto mb-2 opacity-30" />
                                <p className="font-medium">Belum ada reward aktif</p>
                                <p className="text-sm mt-1">Aktifkan reward di bawah agar tampil ke user.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {activeRewards.map((r) => (
                                    <div key={r.id} className="card p-5 border-2 border-green-300 bg-green-50">
                                        <div className="flex items-start gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                                    <span className={`badge text-xs capitalize ${jenisColor[r.jenis] ?? 'bg-earth-100 text-earth-700'}`}>
                                                        {r.jenis}
                                                    </span>
                                                    <span className="badge bg-green-100 text-green-700 text-xs">
                                                        Aktif
                                                    </span>
                                                    {r.nilai && (
                                                        <span className="text-brand-500 font-bold text-sm">{r.nilai}</span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-earth-900">{r.nama_reward}</h3>
                                                <p className="text-sm text-earth-600 mt-1 leading-relaxed line-clamp-2">
                                                    {r.deskripsi}
                                                </p>

                                                <div className="flex flex-wrap gap-4 mt-3 text-xs text-earth-500">
                                                    {r.kode_kupon && (
                                                        <span className="font-mono bg-white border border-green-200 rounded-lg px-2 py-1 text-earth-700">
                                                            {r.kode_kupon}
                                                        </span>
                                                    )}
                                                    {r.stok !== null ? (
                                                        <span>Sisa stok: {r.stok - r.total_diklaim}/{r.stok}</span>
                                                    ) : (
                                                        <span>Stok tidak terbatas</span>
                                                    )}
                                                    <span>Diklaim: {r.total_diklaim}x</span>
                                                    {r.berlaku_dari && (
                                                        <span>
                                                            {formatDate(r.berlaku_dari)}
                                                            {r.berlaku_sampai && ` s/d ${formatDate(r.berlaku_sampai)}`}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    onClick={() => openEdit(r)}
                                                    className="btn-ghost p-2 text-earth-400 hover:text-blue-500"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggle(r)}
                                                    className="btn-secondary text-sm px-3 py-2 text-red-500 border-red-200 hover:bg-red-50"
                                                    title="Nonaktifkan"
                                                >
                                                    <ToggleLeft className="h-4 w-4" /> Nonaktifkan
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Reward Nonaktif */}
                    <div>
                        <h2 className="font-semibold text-earth-900 mb-3 flex items-center gap-2">
                            <ToggleLeft className="h-4 w-4 text-earth-400" />
                            Reward Nonaktif ({inactiveRewards.length})
                            <span className="text-xs font-normal text-earth-400">— tidak tampil ke user</span>
                        </h2>

                        {inactiveRewards.length === 0 ? (
                            <div className="card p-8 text-center border-2 border-dashed border-earth-200 text-earth-400">
                                <p className="text-sm">Belum ada reward nonaktif.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {inactiveRewards.map((r) => (
                                    <div key={r.id} className="card p-5 opacity-70 hover:opacity-100 transition-all">
                                        <div className="flex items-start gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                                    <span className={`badge text-xs capitalize ${jenisColor[r.jenis] ?? 'bg-earth-100 text-earth-700'}`}>
                                                        {r.jenis}
                                                    </span>
                                                    <span className="badge bg-earth-100 text-earth-500 text-xs">
                                                        Nonaktif
                                                    </span>
                                                    {r.nilai && (
                                                        <span className="text-earth-500 font-semibold text-sm">{r.nilai}</span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-earth-900">{r.nama_reward}</h3>
                                                <p className="text-sm text-earth-500 mt-1 line-clamp-2">{r.deskripsi}</p>

                                                <div className="flex flex-wrap gap-4 mt-2 text-xs text-earth-400">
                                                    {r.kode_kupon && (
                                                        <span className="font-mono bg-earth-50 border border-earth-200 rounded px-2 py-0.5">
                                                            {r.kode_kupon}
                                                        </span>
                                                    )}
                                                    {r.stok !== null ? (
                                                        <span>Stok: {r.stok - r.total_diklaim}/{r.stok}</span>
                                                    ) : (
                                                        <span>Stok tidak terbatas</span>
                                                    )}
                                                    <span>Diklaim: {r.total_diklaim}x</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    onClick={() => handleToggle(r)}
                                                    className="btn-primary text-sm px-3 py-2"
                                                    title="Aktifkan"
                                                >
                                                    <ToggleRight className="h-4 w-4" /> Aktifkan
                                                </button>
                                                <button
                                                    onClick={() => openEdit(r)}
                                                    className="btn-ghost p-2 text-earth-400 hover:text-blue-500"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(r.id)}
                                                    className="btn-ghost p-2 text-earth-400 hover:text-red-500"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Modal form */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-earth-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                            <h3 className="font-bold text-earth-900">
                                {editId ? 'Edit Reward' : 'Tambah Reward Baru'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-earth-400 hover:text-earth-700">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="label">Nama Reward *</label>
                                <input
                                    className="input"
                                    placeholder="cth: Voucher Laundry Sepatu"
                                    value={form.nama_reward}
                                    onChange={(e) => setForm(p => ({ ...p, nama_reward: e.target.value }))}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Jenis *</label>
                                    <select
                                        className="input"
                                        value={form.jenis}
                                        onChange={(e) => setForm(p => ({ ...p, jenis: e.target.value }))}
                                    >
                                        {JENIS_OPTIONS.map(j => (
                                            <option key={j} value={j} className="capitalize">{j}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Nilai</label>
                                    <input
                                        className="input"
                                        placeholder="cth: Rp 25.000 / 50%"
                                        value={form.nilai}
                                        onChange={(e) => setForm(p => ({ ...p, nilai: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Deskripsi *</label>
                                <textarea
                                    className="input resize-none"
                                    rows={3}
                                    placeholder="Jelaskan detail reward ini..."
                                    value={form.deskripsi}
                                    onChange={(e) => setForm(p => ({ ...p, deskripsi: e.target.value }))}
                                />
                            </div>

                            <div>
                                <label className="label">Kode Kupon</label>
                                <input
                                    className="input font-mono uppercase tracking-wider"
                                    placeholder="DONASI-XXX"
                                    value={form.kode_kupon}
                                    onChange={(e) => setForm(p => ({ ...p, kode_kupon: e.target.value.toUpperCase() }))}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Berlaku Dari</label>
                                    <input
                                        className="input"
                                        type="date"
                                        value={form.berlaku_dari}
                                        onChange={(e) => setForm(p => ({ ...p, berlaku_dari: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="label">Berlaku Sampai</label>
                                    <input
                                        className="input"
                                        type="date"
                                        value={form.berlaku_sampai}
                                        onChange={(e) => setForm(p => ({ ...p, berlaku_sampai: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">
                                    Stok <span className="text-earth-400 text-xs">(kosongkan = tidak terbatas)</span>
                                </label>
                                <input
                                    className="input"
                                    type="number"
                                    min="1"
                                    placeholder="Kosongkan jika tidak terbatas"
                                    value={form.stok}
                                    onChange={(e) => setForm(p => ({ ...p, stok: e.target.value }))}
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-stone-50 border border-earth-100">
                                <div>
                                    <label className="text-sm font-medium text-earth-700">Status Aktif</label>
                                    <p className="text-xs text-earth-400 mt-0.5">
                                        Reward aktif akan tampil ke user
                                    </p>
                                </div>
                                <button
                                    onClick={() => setForm(p => ({ ...p, status_aktif: !p.status_aktif }))}
                                    className="flex items-center gap-2"
                                >
                                    {form.status_aktif ? (
                                        <ToggleRight className="h-8 w-8 text-green-500" />
                                    ) : (
                                        <ToggleLeft className="h-8 w-8 text-earth-300" />
                                    )}
                                    <span className={`text-sm font-medium ${form.status_aktif ? 'text-green-600' : 'text-earth-400'}`}>
                                        {form.status_aktif ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white border-t border-earth-100 px-6 py-4 flex gap-3 rounded-b-2xl">
                            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                                Batal
                            </button>
                            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                                {saving ? (
                                    <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan...</>
                                ) : editId ? 'Perbarui' : 'Simpan Reward'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}