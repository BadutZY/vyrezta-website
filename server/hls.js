/* ============================================================================
   Proxy HLS — untuk stream IDN Live (AWS IVS, *.live-video.net) & Showroom.

   Kenapa perlu: CDN IDN/Showroom menolak request dari JavaScript di domain lain (CORS / playback
   restriction), sehingga hls.js yang menembak CDN langsung gagal atau macet lama. Semua request
   (manifest, sub-playlist, tiap segmen) dilewatkan server sendiri:
       browser (hls.js) -> /api/hls?u=<base64url(url asli)> -> CDN  (server ke server, tanpa CORS)
   Manifest .m3u8 ditulis ulang supaya sub-playlist & segmen juga lewat proxy ini.

   Memakai Request/Response standar web, jadi dipakai oleh:
     - api/hls.js       (Vercel Edge Function — cepat, tanpa cold start)
     - vite.config.js   (middleware `npm run dev`)
============================================================================ */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'range, content-type',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Expose-Headers': 'content-length, content-range, accept-ranges',
};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const err = (status, message) =>
  new Response(JSON.stringify({ ok: false, message }), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export function toB64u(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromB64u(s) {
  const b = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Tolak target lokal/privat & IP literal (SSRF). Hanya domain publik lewat https:443. */
export function blockedHost(url) {
  const h = url.hostname.toLowerCase();
  if (url.port && url.port !== '443') return true;
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) return true;
  if (h.startsWith('[') || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || !h.includes('.')) return true;
  return false;
}

const isPlaylist = (u, ct) => /\.m3u8$/i.test(u.pathname) || /mpegurl/i.test(ct || '');

function rewrite(text, base, proxyPath) {
  const wrap = (abs) => `${proxyPath}?u=${toB64u(abs)}`;
  return text.split(/\r?\n/).map((line) => {
    const t = line.trim();
    if (!t) return line;
    if (t.startsWith('#')) {
      return line.replace(/URI="([^"]+)"/g, (m, uri) => {
        try { return `URI="${wrap(new URL(uri, base).toString())}"`; } catch (e) { return m; }
      });
    }
    try { return wrap(new URL(t, base).toString()); } catch (e) { return line; }
  }).join('\n');
}

export async function handleHls(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'GET' && request.method !== 'HEAD') return err(405, 'Method not allowed');

  const reqUrl = new URL(request.url);
  const u = reqUrl.searchParams.get('u');
  if (!u) return err(400, "Parameter 'u' wajib diisi.");
  let target;
  try { target = new URL(fromB64u(u)); } catch (e) { return err(400, "Parameter 'u' bukan base64url yang valid."); }
  if (target.protocol !== 'https:') return err(400, 'Hanya URL https yang diizinkan.');
  if (blockedHost(target)) return err(403, 'Host tidak diizinkan.');

  const headers = { 'User-Agent': UA };
  const range = request.headers.get('range');
  if (range) headers.range = range;

  let up;
  try {
    up = await fetch(target.toString(), { headers, redirect: 'follow', signal: AbortSignal.timeout(12000) });
  } catch (e) {
    return err(502, 'Tidak bisa menghubungi server stream.');
  }
  if (!up.ok && up.status !== 206) return err(up.status === 404 || up.status === 403 ? up.status : 502, `Upstream HTTP ${up.status}`);

  const ct = up.headers.get('content-type') || '';
  if (isPlaylist(target, ct)) {
    const text = await up.text();
    return new Response(rewrite(text, up.url || target.toString(), reqUrl.pathname), {
      status: 200,
      headers: { ...CORS, 'Content-Type': 'application/vnd.apple.mpegurl', 'Cache-Control': 'no-store' },
    });
  }

  const out = { ...CORS, 'Cache-Control': 'public, max-age=31536000, immutable' };
  for (const k of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
    const v = up.headers.get(k);
    if (v) out[k] = v;
  }
  return new Response(request.method === 'HEAD' ? null : up.body, { status: up.status, headers: out });
}
