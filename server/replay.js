/* ============================================================================
   Replay Live (YouTube) — sisi SERVER

   Mengambil 1 video TERBARU dari tiap playlist kanal "JKT48 Live" (IDN & Showroom)
   lewat YouTube Data API v3. API key tetap di server dan tidak sampai ke browser.

   Cara kerja
   1. playlistItems.list  -> membaca playlist (maks. MAX_PAGES x 50 video) dan mengurutkan
      berdasarkan TANGGAL TAYANG video (videoPublishedAt), jadi tetap benar walau urutan
      playlist di YouTube diatur manual / terbalik.
   2. videos.list         -> memeriksa beberapa kandidat teratas (publik, bukan live / upcoming),
      sekaligus mengambil durasi, jumlah tayang, dan thumbnail.
   3. Hasil di-cache REPLAY_CACHE_MIN menit dan dibagi ke semua pengunjung (hemat kuota).
      Video baru di playlist otomatis muncul setelah cache habis.

   ENV:
     YOUTUBE_API_KEY          wajib (atau VITE_YOUTUBE_API_KEY yang sudah ada sebagai cadangan)
     REPLAY_IDN_PLAYLIST      opsional, ID / link playlist IDN (default: shared/live.js)
     REPLAY_SHOWROOM_PLAYLIST opsional, ID / link playlist Showroom (default: shared/live.js)
     REPLAY_CACHE_MIN         opsional, default 10. Jeda minimal antar-pengecekan ke YouTube.
============================================================================ */
import { REPLAY_PLAYLISTS } from '../shared/live.js';

const API = 'https://www.googleapis.com/youtube/v3';
const MAX_PAGES = 10; // 10 x 50 = 500 video per playlist
const CANDIDATES = 5; // kandidat terbaru yang diperiksa (jaga-jaga ada yang privat / belum selesai live)
const str = (v) => (v == null ? '' : String(v).trim());

const STATE = (globalThis.__vyrezta_replay ||= { data: null, at: 0, inflight: null, key: '' });

/** Terima ID playlist atau link playlist lengkap. */
function playlistId(v) {
  const s = str(v);
  if (!s) return '';
  const m = s.match(/[?&]list=([\w-]+)/);
  return m ? m[1] : s;
}

async function yt(path, params, key) {
  const url = `${API}/${path}?${new URLSearchParams({ ...params, key })}`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => null);
    if (!r.ok) {
      const e = (j && j.error) || {};
      const reason = (e.errors && e.errors[0] && e.errors[0].reason) || '';
      const msg = {
        quotaExceeded: 'Kuota harian YouTube API habis',
        rateLimitExceeded: 'YouTube API sedang membatasi permintaan',
        keyInvalid: 'API key YouTube tidak valid',
        playlistNotFound: 'Playlist YouTube tidak ditemukan',
        forbidden: 'Akses ke playlist ditolak',
        ipRefererBlocked: 'API key YouTube dibatasi (cek pembatasan key di Google Cloud)',
        accessNotConfigured: 'YouTube Data API v3 belum diaktifkan untuk key ini',
      }[reason];
      throw new Error(msg || e.message || `YouTube API HTTP ${r.status}`);
    }
    return j || {};
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('Waktu habis saat menghubungi YouTube');
    throw e;
  } finally {
    clearTimeout(t);
  }
}

/** ISO 8601 (PT1H2M3S) -> detik */
function seconds(iso = '') {
  const m = String(iso).match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return null;
  const [d, h, mi, s] = [m[1], m[2], m[3], m[4]].map((x) => Number(x || 0));
  return d * 86400 + h * 3600 + mi * 60 + s;
}

/** ID video paling baru (urut tanggal tayang) dari satu playlist. */
async function newestIds(listId, key) {
  const rows = [];
  let pageToken = '';
  for (let i = 0; i < MAX_PAGES; i++) {
    const j = await yt('playlistItems', { part: 'snippet,contentDetails,status', playlistId: listId, maxResults: '50', ...(pageToken ? { pageToken } : {}) }, key);
    for (const it of j.items || []) {
      const id = (it.contentDetails && it.contentDetails.videoId) || (it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId);
      const priv = it.status && it.status.privacyStatus;
      if (!id || (priv && priv !== 'public')) continue; // privat / dihapus
      const at = Date.parse((it.contentDetails && it.contentDetails.videoPublishedAt) || (it.snippet && it.snippet.publishedAt) || '');
      if (Number.isNaN(at)) continue;
      rows.push({ id, at });
    }
    pageToken = j.nextPageToken || '';
    if (!pageToken) break;
  }
  rows.sort((a, b) => b.at - a.at);
  return rows.slice(0, CANDIDATES).map((r) => r.id);
}

function pickThumb(th = {}, id) {
  const t = th.maxres || th.standard || th.high || th.medium || th.default;
  return (t && t.url) || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** Video terbaru yang layak tampil dari satu playlist, atau null bila playlist kosong. */
async function newestVideo(listId, key) {
  if (!listId) return null;
  const ids = await newestIds(listId, key);
  if (!ids.length) return null;
  const j = await yt('videos', { part: 'snippet,contentDetails,statistics,status', id: ids.join(','), maxResults: String(ids.length) }, key);
  const byId = new Map((j.items || []).map((v) => [v.id, v]));
  for (const id of ids) {
    const v = byId.get(id);
    if (!v) continue;
    const st = v.status || {};
    const sn = v.snippet || {};
    if (st.privacyStatus && st.privacyStatus !== 'public') continue;
    if (sn.liveBroadcastContent && sn.liveBroadcastContent !== 'none') continue; // masih live / dijadwalkan
    const views = v.statistics && v.statistics.viewCount != null ? Number(v.statistics.viewCount) : null;
    return {
      id,
      title: sn.title || '',
      channel: sn.channelTitle || '',
      publishedAt: sn.publishedAt || null,
      thumbnail: pickThumb(sn.thumbnails, id),
      duration: seconds(v.contentDetails && v.contentDetails.duration),
      views: Number.isFinite(views) ? views : null,
      embeddable: st.embeddable !== false,
      url: `https://www.youtube.com/watch?v=${id}`,
    };
  }
  return null;
}

async function refresh(env, key) {
  const lists = {
    idn: playlistId(env.REPLAY_IDN_PLAYLIST) || REPLAY_PLAYLISTS.idn.id,
    showroom: playlistId(env.REPLAY_SHOWROOM_PLAYLIST) || REPLAY_PLAYLISTS.showroom.id,
  };
  const prev = STATE.data && STATE.key === key ? STATE.data : null;
  const names = Object.keys(lists);
  const res = await Promise.allSettled(names.map((n) => newestVideo(lists[n], key)));
  const items = {};
  const errors = {};
  let failed = false;
  res.forEach((r, i) => {
    const n = names[i];
    if (r.status === 'fulfilled') items[n] = r.value;
    else {
      failed = true;
      errors[n] = (r.reason && r.reason.message) || 'Gagal memuat replay';
      items[n] = prev ? prev.items[n] || null : null; // pertahankan video terakhir yang valid
    }
  });
  STATE.data = { items, errors, updatedAt: Date.now() };
  STATE.key = key;
  // Bila ada yang gagal, coba lagi sekitar 1 menit kemudian, bukan menunggu satu siklus cache penuh.
  STATE.retrySoon = failed;
}

export async function handleReplay(env = process.env) {
  const key = str(env.YOUTUBE_API_KEY) || str(env.VITE_YOUTUBE_API_KEY);
  const empty = { idn: null, showroom: null };
  if (!key) {
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, items: empty, errors: {}, meta: { error: 'YOUTUBE_API_KEY belum diisi di ENV' } } };
  }
  const ttl = Math.max(1, Number(env.REPLAY_CACHE_MIN) || 10) * 60e3;
  const age = Date.now() - STATE.at;
  const fresh = STATE.data && STATE.key === key && age < (STATE.retrySoon ? 60e3 : ttl);

  if (!fresh) {
    if (!STATE.inflight) {
      STATE.inflight = refresh(env, key)
        .catch((e) => {
          STATE.data = { items: (STATE.data && STATE.data.items) || empty, errors: { idn: e.message, showroom: e.message }, updatedAt: Date.now() };
          STATE.key = key;
          STATE.retrySoon = true;
        })
        .finally(() => { STATE.at = Date.now(); STATE.inflight = null; });
    }
    await STATE.inflight;
  }

  const d = STATE.data || { items: empty, errors: {}, updatedAt: Date.now() };
  const hasErr = Object.keys(d.errors || {}).length > 0;
  return {
    status: 200,
    headers: { 'Cache-Control': hasErr ? 'no-store' : 'public, s-maxage=120, stale-while-revalidate=300' },
    body: { ok: !hasErr, items: d.items, errors: d.errors || {}, meta: { updatedAt: d.updatedAt, cacheMin: Math.round(ttl / 60e3) } },
  };
}
