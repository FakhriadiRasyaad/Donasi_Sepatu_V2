// lib/utils.ts

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function kondisiLabel(pct: number): { label: string; color: string } {
  if (pct >= 80) return { label: 'Sangat Baik', color: 'text-green-600' }
  if (pct >= 60) return { label: 'Baik',        color: 'text-brand-600' }
  if (pct >= 40) return { label: 'Cukup',       color: 'text-yellow-600' }
  return              { label: 'Perlu Perbaikan', color: 'text-red-500'  }
}

export function statusLabel(status: string): { label: string; color: string; bg: string } {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    pending:    { label: 'Menunggu',   color: 'text-yellow-700', bg: 'bg-yellow-100' },
    diterima:   { label: 'Diterima',   color: 'text-blue-700',   bg: 'bg-blue-100'   },
    disalurkan: { label: 'Disalurkan', color: 'text-green-700',  bg: 'bg-green-100'  },
    ditolak:    { label: 'Ditolak',    color: 'text-red-700',    bg: 'bg-red-100'    },
  }
  return map[status] ?? { label: status, color: 'text-gray-700', bg: 'bg-gray-100' }
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

export function formatNumber(n: number): string {
  return n.toLocaleString('id-ID')
}
