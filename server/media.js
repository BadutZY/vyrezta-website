/* ============================================================================
   Proxy gambar — untuk gambar berita dari jkt48.com

   Kenapa perlu: jkt48.com menolak gambar yang dipanggil langsung dari situs lain (hotlink protection
   -> 403). Gambar diambil server tanpa Referer lalu diteruskan ke browser dan di-cache di CDN.

   Aturan keamanan:
   - hanya https, hanya host jkt48.com / jkt48connect.app (beserta subdomain), tanpa port khusus
   - setiap lompatan redirect diperiksa ulang (mencegah dialihkan ke host lain / jaringan internal)
   - respons wajib image/* (SVG ditolak karena bisa memuat script) dan maksimal 8 MB

   Dipakai oleh api/media.js (Vercel Edge) dan vite.config.js (dev).
============================================================================ */
import { isMediaHost } from '../shared/news.js';
import { blockedHost } from './hls.js';

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_HOPS = 3;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const fail = (status, message) =>
  new Response(JSON.stringify({ ok: false, message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

function allowed(url) {
  return url.protocol === 'https:' && !url.username && !url.password && !blockedHost(url) && isMediaHost(url.hostname);
}

export async function handleMedia(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return fail(405, 'Method not allowed');

  const raw = new URL(request.url).searchParams.get('url');
  if (!raw || raw.length > 2048) return fail(400, "Parameter 'url' wajib diisi.");
  let target;
  try { target = new URL(raw); } catch (e) { return fail(400, 'URL tidak valid.'); }
  if (!allowed(target)) return fail(403, 'Host gambar tidak diizinkan.');

  let res = null;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    try {
      res = await fetch(target.toString(), {
        headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/*,*/*;q=0.5' },
        redirect: 'manual',
        signal: AbortSignal.timeout(12000),
      });
    } catch (e) {
      return fail(502, 'Tidak bisa mengambil gambar.');
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      let next;
      try { next = new URL(res.headers.get('location'), target); } catch (e) { return fail(502, 'Redirect tidak valid.'); }
      if (!allowed(next)) return fail(403, 'Redirect ke host yang tidak diizinkan.');
      target = next;
      res = null;
      continue;
    }
    break;
  }
  if (!res) return fail(502, 'Terlalu banyak redirect.');
  if (!res.ok) return fail(res.status === 404 || res.status === 403 ? res.status : 502, `Upstream HTTP ${res.status}`);

  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!type.startsWith('image/') || type.includes('svg')) return fail(415, 'Bukan gambar yang didukung.');
  const declared = Number(res.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BYTES) return fail(413, 'Gambar terlalu besar.');

  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) return fail(413, 'Gambar terlalu besar.');

  return new Response(request.method === 'HEAD' ? null : buf, {
    status: 200,
    headers: {
      'Content-Type': type,
      'Content-Length': String(buf.byteLength),
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
