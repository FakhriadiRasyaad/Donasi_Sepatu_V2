'use client'

import { useEffect, useState } from 'react'
import { Users, Search, Loader2, Shield, User, ToggleLeft, ToggleRight, Package, CheckSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { formatDate, cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth'

interface UserData {
    id: number
    nama: string
    email: string
    role: 'admin' | 'user'
    is_active: boolean
    total_donasi: number
    total_checkin: number
    created_at: string
}

export default function AdminUsersPage() {
    const { user: currentUser } = useAuthStore()
    const [users, setUsers] = useState<UserData[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState('')
    const [page, setPage] = useState(1)
    const [lastPage, setLastPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [toggling, setToggling] = useState<number | null>(null)

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: String(page) })
            if (search) params.set('search', search)
            if (roleFilter) params.set('role', roleFilter)
            const r = await api.get(`/admin/users?${params}`)
            setUsers(r.data.data.users)
            setLastPage(r.data.data.pagination.last_page)
            setTotal(r.data.data.pagination.total)
        } catch {
            toast.error('Gagal memuat data user.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchUsers() }, [search, roleFilter, page])

    const handleToggle = async (u: UserData) => {
        if (u.id === currentUser?.id) return toast.error('Tidak bisa menonaktifkan akun sendiri.')
        setToggling(u.id)
        try {
            await api.patch(`/admin/users/${u.id}`, { is_active: !u.is_active })
            toast.success(`User ${!u.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`)
            fetchUsers()
        } catch (err: any) {
            toast.error(err.response?.data?.message ?? 'Gagal mengubah status.')
        } finally {
            setToggling(null)
        }
    }

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-earth-900 flex items-center gap-2">
                    <Users className="h-6 w-6 text-brand-500" /> Manajemen User
                </h1>
                <p className="text-earth-500 mt-1">
                    Kelola akun pengguna platform. Total: {total} user.
                </p>
            </div>

            {/* Filter */}
            <div className="flex gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-earth-400" />
                    <input
                        className="input pl-9"
                        placeholder="Cari nama atau email..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                    />
                </div>
                <select
                    className="input w-auto min-w-32"
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
                >
                    <option value="">Semua Role</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
                </div>
            ) : users.length === 0 ? (
                <div className="card p-16 text-center text-earth-400">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>Tidak ada user ditemukan.</p>
                </div>
            ) : (
                <>
                    <div className="card overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-stone-50 border-b border-earth-100">
                                <tr>
                                    <th className="text-left px-5 py-3.5 font-semibold text-earth-600">User</th>
                                    <th className="text-left px-4 py-3.5 font-semibold text-earth-600 hidden md:table-cell">Role</th>
                                    <th className="text-center px-4 py-3.5 font-semibold text-earth-600 hidden lg:table-cell">Donasi</th>
                                    <th className="text-center px-4 py-3.5 font-semibold text-earth-600 hidden lg:table-cell">Check-in</th>
                                    <th className="text-left px-4 py-3.5 font-semibold text-earth-600 hidden md:table-cell">Bergabung</th>
                                    <th className="text-center px-4 py-3.5 font-semibold text-earth-600">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-earth-100">
                                {users.map((u) => (
                                    <tr key={u.id} className={cn('hover:bg-stone-50 transition-colors', !u.is_active && 'opacity-60')}>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    'h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0',
                                                    u.role === 'admin' ? 'bg-brand-100' : 'bg-earth-100'
                                                )}>
                                                    {u.role === 'admin' ? (
                                                        <Shield className="h-4 w-4 text-brand-600" />
                                                    ) : (
                                                        <User className="h-4 w-4 text-earth-500" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-earth-900 truncate">{u.nama}</p>
                                                    <p className="text-xs text-earth-400 truncate">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 hidden md:table-cell">
                                            <span className={cn(
                                                'badge text-xs capitalize',
                                                u.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-earth-100 text-earth-600'
                                            )}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-center hidden lg:table-cell">
                                            <div className="flex items-center justify-center gap-1 text-earth-600">
                                                <Package className="h-3.5 w-3.5 text-earth-400" />
                                                {u.total_donasi}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-center hidden lg:table-cell">
                                            <div className="flex items-center justify-center gap-1 text-earth-600">
                                                <CheckSquare className="h-3.5 w-3.5 text-earth-400" />
                                                {u.total_checkin}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-earth-500 hidden md:table-cell text-xs">
                                            {formatDate(u.created_at)}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            {u.id === currentUser?.id ? (
                                                <span className="text-xs text-earth-400 italic">Kamu</span>
                                            ) : (
                                                <button
                                                    onClick={() => handleToggle(u)}
                                                    disabled={toggling === u.id}
                                                >
                                                    {toggling === u.id ? (
                                                        <Loader2 className="h-5 w-5 animate-spin text-earth-400" />
                                                    ) : u.is_active ? (
                                                        <ToggleRight className="h-6 w-6 text-green-500 hover:text-green-600 transition-colors" />
                                                    ) : (
                                                        <ToggleLeft className="h-6 w-6 text-earth-300 hover:text-earth-500 transition-colors" />
                                                    )}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {lastPage > 1 && (
                        <div className="flex justify-center gap-2 mt-6">
                            {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPage(p)}
                                    className={cn(
                                        'h-9 w-9 rounded-xl text-sm font-medium transition-all',
                                        page === p
                                            ? 'bg-brand-500 text-white'
                                            : 'bg-white border border-earth-200 text-earth-600 hover:border-brand-300'
                                    )}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}