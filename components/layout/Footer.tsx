import Link from 'next/link'
import Image from 'next/image'
import { Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-earth-950 text-earth-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Image
                src="/favicon.ico"
                alt="Sepatu Donasi"
                width={32}
                height={32}
                className="rounded-lg"
              />
            </div>
            <p className="text-sm leading-relaxed text-earth-400">
              Platform donasi sepatu layak pakai yang menghubungkan donatur dengan mereka yang membutuhkan.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Navigasi</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/',       label: 'Home' },
                { href: '/galeri', label: 'Galeri Sepatu' },
                { href: '/auth/register', label: 'Daftar & Donasi' },
                { href: '/auth/login',    label: 'Login' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-earth-400 hover:text-brand-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Kontak</h4>
            <ul className="space-y-2.5 text-sm text-earth-400">
              <li>📧 info@sepatudonasi.id</li>
              <li>📍 Bandung, Jawa Barat</li>
              <li>📱 Instagram: @sepatudonasi</li>
            </ul>
          </div>
        </div>

        <hr className="mt-10 mb-6 border-earth-800" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-earth-500">
          <span>© {new Date().getFullYear()} SepatuDonasi. Semua hak dilindungi.</span>
          <span className="flex items-center gap-1">
            Dibuat dengan <Heart className="h-3 w-3 text-accent-400 fill-accent-400" /> untuk Indonesia
          </span>
        </div>
      </div>
    </footer>
  )
}
