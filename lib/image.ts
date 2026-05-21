// lib/image.ts
// Helper untuk menyusun URL gambar dari Laravel storage.
// featured_image disimpan sebagai path relatif, mis. "artikels/abc.jpg"

// Deklarasi minimal agar tidak bergantung pada @types/node.
// Di project Next.js, process.env diisi saat build (NEXT_PUBLIC_*).
declare const process: { env: Record<string, string | undefined> };

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

// Base origin tanpa "/api" — mis. http://localhost:8000
const ORIGIN = API_URL.replace(/\/api\/?$/, '');

/**
 * Mengubah path storage menjadi URL lengkap.
 * Contoh: "artikels/abc.jpg" -> "http://localhost:8000/storage/artikels/abc.jpg"
 */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  // Jika sudah berupa URL absolut, kembalikan apa adanya
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.replace(/^\/?storage\//, '').replace(/^\//, '');
  return `${ORIGIN}/storage/${clean}`;
}

// Placeholder bila artikel tidak punya gambar
export const ARTICLE_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
       <rect width="800" height="450" fill="#e7e2d9"/>
       <text x="50%" y="50%" font-family="sans-serif" font-size="28" fill="#9c9488"
             text-anchor="middle" dominant-baseline="middle">Sepatu Donasi</text>
     </svg>`,
  );