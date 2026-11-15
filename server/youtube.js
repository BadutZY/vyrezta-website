/* ============================================================================
   Proxy YouTube (Featured Videos) — sisi SERVER

   Browser memanggil GET /api/youtube?ids=ID1,ID2,... ; server yang memanggil
   YouTube Data API v3 memakai key dari ENV, jadi key TIDAK pernah sampai ke browser.

   ENV:
     YOUTUBE_API_KEY   wajib (TANPA awalan VITE_)
     YOUTUBE_CACHE_MIN opsional, default 360 (6 jam). Jeda sebelum data video diambil ulang.
============================================================================ */
const str = (v) => (v == null ? '' : String(v).trim());
const ID_RE = /^[\w-]{11}$/;
const MAX_IDS = 50;

const CACHE = (globalThis.__vyrezta_yt ||= new Map()); // id -> { at, v }

export async function handleYouTube(env = process.env, query = {}) {
  const headers = { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' };
  const key = str(env.YOUTUBE_API_KEY);
  if (!key) {
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, items: {}, message: 'YOUTUBE_API_KEY belum diisi di ENV' } };
  }

  const ids = [...new Set(str(query.ids).split(',').map((s) => s.trim()).filter((s) => ID_RE.test(s)))].slice(0, MAX_IDS);
  if (!ids.length) return { status: 400, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, items: {}, message: 'Parameter ids tidak valid' } };

  const ttl = (Number(env.YOUTUBE_CACHE_MIN) > 0 ? Number(env.YOUTUBE_CACHE_MIN) : 360) * 60 * 1000;
  const now = Date.now();
  const items = {};
  const need = [];
  for (const id of ids) {
    const c = CACHE.get(id);
    if (c && now - c.at < ttl) items[id] = c.v;
    else need.push(id);
  }

  if (need.length) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/videos?${new URLSearchParams({ part: 'snippet,contentDetails', id: need.join(','), key })}`;
      const r = await fetch(url);
      if (!r.ok) {
        // jangan bocorkan detail error (bisa memuat info key) ke browser
        return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, items, message: `YouTube API ${r.status}` } };
      }
      const j = await r.json();
      for (const it of j.items || []) {
        const v = {
          title: it.snippet?.title || '',
          publishedAt: it.snippet?.publishedAt || '',
          duration: it.contentDetails?.duration || '',
        };
        items[it.id] = v;
        CACHE.set(it.id, { at: now, v });
      }
    } catch {
      return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, items, message: 'Gagal menghubungi YouTube' } };
    }
  }
  return { status: 200, headers, body: { ok: true, items } };
}
