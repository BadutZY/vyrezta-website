import { useEffect, useState } from 'react';

/* Opsional: isi VITE_YOUTUBE_API_KEY di file .env agar TANGGAL & DURASI ikut terisi otomatis.
   Tanpa key, judul tetap terisi otomatis (lewat YouTube oEmbed). */
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

/* Ambil ID video dari berbagai bentuk link YouTube. */
export function getYouTubeId(input = '') {
  const s = String(input).trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    if (host === 'youtu.be') return (u.pathname.slice(1).split('/')[0] || '').slice(0, 11);
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = u.searchParams.get('v');
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch { /* bukan URL valid */ }
  return '';
}

const fmtDate = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const fmtDuration = (iso = '') => {
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return '';
  const [h, mi, s] = [m[1] || 0, m[2] || 0, m[3] || 0].map(Number);
  if (!h && !mi && !s) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(mi)}:${pad(s)}` : `${mi}:${pad(s)}`;
};

/* cache sederhana agar tidak mengambil ulang tiap render / pindah halaman */
const mem = new Map();
const read = (id) => {
  if (mem.has(id)) return mem.get(id);
  try {
    const v = JSON.parse(sessionStorage.getItem(`yt:${id}`));
    if (v) mem.set(id, v);
    return v || null;
  } catch { return null; }
};
const write = (id, v) => {
  mem.set(id, v);
  try { sessionStorage.setItem(`yt:${id}`, JSON.stringify(v)); } catch { /* abaikan */ }
};

async function fromApi(ids) {
  const out = {};
  if (!API_KEY) return out;
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    try {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${chunk.join(',')}&key=${API_KEY}`);
      if (!r.ok) continue;
      const j = await r.json();
      for (const it of j.items || []) {
        out[it.id] = {
          title: it.snippet?.title || '',
          date: fmtDate(it.snippet?.publishedAt),
          len: fmtDuration(it.contentDetails?.duration),
        };
      }
    } catch { /* lanjut ke oEmbed */ }
  }
  return out;
}

async function fromOEmbed(id) {
  const watch = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
  const urls = [`https://www.youtube.com/oembed?url=${watch}&format=json`, `https://noembed.com/embed?url=${watch}`];
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const j = await r.json();
      if (j.title) return { title: j.title };
    } catch { /* coba sumber berikutnya */ }
  }
  return {};
}

/* Mengembalikan { [id]: { title, date, len } } — terisi bertahap saat data selesai diambil. */
export function useYouTubeMeta(ids) {
  const key = ids.join(',');
  const snapshot = () => Object.fromEntries(ids.map((id) => [id, read(id)]).filter(([, v]) => v));
  const [meta, setMeta] = useState(snapshot);

  useEffect(() => {
    let off = false;
    const need = ids.filter((id) => !read(id));
    if (!need.length) { setMeta(snapshot()); return undefined; }
    (async () => {
      const got = await fromApi(need);
      await Promise.all(need.map(async (id) => {
        if (!got[id]?.title) got[id] = { ...(got[id] || {}), ...(await fromOEmbed(id)) };
      }));
      need.forEach((id) => { if (got[id]?.title) write(id, got[id]); });
      if (!off) setMeta(snapshot());
    })();
    return () => { off = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return meta;
}
