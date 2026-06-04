import { Target, Eye, Handshake } from 'lucide-react'

interface Props {
  visi: string | null
  misi: string | null
}

export default function VisiMisiSection({ visi, misi }: Props) {
  const misiItems = misi?.split('\n').filter(Boolean) ?? []

  return (
    <section id="tentang" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-16">
          <p className="text-brand-500 font-semibold text-sm uppercase tracking-widest mb-3">Tentang Kami</p>
          <h2 className="section-title">Mengapa SepatuDonasi?</h2>
          <p className="section-subtitle max-w-xl mx-auto">
            Kami percaya setiap orang berhak melangkah dengan nyaman.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Visi */}
          <div className="card p-8 border-l-4 border-brand-400 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-xl bg-brand-50 flex items-center justify-center">
                <Eye className="h-5 w-5 text-brand-500" />
              </div>
              <h3 className="text-xl font-bold text-earth-950 font-display">Visi</h3>
            </div>
            <p className="text-earth-600 leading-relaxed">
              {visi ?? 'Menjadi platform donasi sepatu terpercaya yang menghubungkan donatur dengan penerima manfaat secara transparan.'}
            </p>
          </div>

          {/* Misi */}
          <div className="card p-8 border-l-4 border-accent-400 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-xl bg-accent-50 flex items-center justify-center">
                <Target className="h-5 w-5 text-accent-600" />
              </div>
              <h3 className="text-xl font-bold text-earth-950 font-display">Misi</h3>
            </div>
            <ul className="space-y-3">
              {misiItems.length > 0 ? misiItems.map((item, i) => (
                <li key={i} className="flex gap-3 text-earth-600">
                  <span className="mt-0.5 h-5 w-5 rounded-full bg-accent-100 text-xs font-bold text-accent-700 flex items-center justify-center flex-shrink-0">
                    {i + 1}
                  </span>
                  {item.replace(/^\d+\.\s*/, '')}
                </li>
              )) : (
                <li className="text-earth-500 italic">Misi belum diisi. Silakan update via Admin CMS.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Value props */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: <Handshake className="h-6 w-6 text-brand-500" />, title: 'Transparan', desc: 'Setiap donasi tercatat dan dapat dipantau statusnya secara real-time.' },
            { icon: <Target className="h-6 w-6 text-brand-500" />, title: 'Tepat Sasaran', desc: 'Sepatu disalurkan langsung ke komunitas yang membutuhkan di seluruh Indonesia.' },
            { icon: <Eye className="h-6 w-6 text-brand-500" />, title: 'Mudah & Cepat', desc: 'Proses donasi yang simpel — cukup isi form dan kirim sepatu kamu.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="text-center p-6 rounded-2xl bg-white border border-earth-100 hover:bg-brand-50 transition-colors group">
              <div className="h-12 w-12 rounded-xl bg-white shadow-sm flex items-center justify-center mx-auto mb-4 group-hover:shadow-md transition-shadow">
                {icon}
              </div>
              <h4 className="font-bold text-earth-950 mb-2">{title}</h4>
              <p className="text-sm text-earth-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
