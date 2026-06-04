// types/index.ts — Semua type global project

export interface User {
  id: number
  nama: string
  email: string
  role: 'admin' | 'user'
  avatar_url: string | null
  member_since: string
}

export interface AuthState {
  token: string | null
  user: User | null
}

export interface StreakStatus {
  minggu_ke: number
  hari_selesai: number
  hari_target: number
  checked_days: number[]
  checked_today: boolean
  streak_done: boolean
  reward_claimed: boolean
}

export interface Donation {
  id: number
  nama_sepatu: string
  ukuran: string
  kondisi: number
  deskripsi: string | null
  foto_url: string | null
  foto_bukti_url?: string | null
  metode_pengiriman: 'antar_langsung' | 'ekspedisi'
  nama_ekspedisi: string | null
  no_resi: string | null
  status: 'pending' | 'diterima' | 'disalurkan' | 'ditolak'
  catatan_admin: string | null
  nama_donatur?: string
  created_at: string
  updated_at: string
}

export interface CheckinDay {
  hari: number
  done: boolean
  tanggal: string | null
  foto_url: string | null
}

export interface Reward {
  id: number
  nama_reward: string
  jenis: 'voucher' | 'diskon' | 'konsultasi' | 'lainnya'
  deskripsi: string
  kode_kupon?: string
  nilai: string | null
  sudah_diklaim?: boolean
  unique_code?: string | null
  berlaku_dari: string | null
  berlaku_sampai: string | null
}

export interface HomepageContent {
  hero_images: { key: string; url: string }[]
  visi: string | null
  misi: string | null
  hero_subtitle: string | null
  display_sepatu: Donation[]
  statistik: {
    total_donasi: number
    total_disalurkan: number
    total_diterima: number
    total_pending: number
  }
}

export interface Pagination {
  total: number
  per_page: number
  current_page: number
  last_page: number
}

export interface ApiResponse<T> {
  status: 'success' | 'error'
  message: string
  data?: T
  errors?: Record<string, string[]>
}
