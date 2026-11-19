/* ============================================================
   Status live IDN & Showroom — store sisi browser

   - Satu store bersama. Status live dicek SEKALI setiap halaman Streaming dikunjungi atau di-refresh
     (GET /api/live). Tidak ada polling berkala, jadi kuota API key hemat dan tidak ada hitung mundur.
   ============================================================ */
import { useEffect, useSyncExternalStore } from 'react';
import { refreshSchedule } from '../../schedule/js/schedule';

const ENDPOINT = '/api/live';
const PROFILE_KEY = 'vyrezta.live.profile';
const readProfile = () => { try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null; } catch (e) { return null; } };
const saveProfile = (p) => { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) { /* abaikan */ } };
let snap = { status: 'idle', items: [], meta: {}, profile: typeof localStorage === 'undefined' ? null : readProfile(), error: null, updatedAt: 0 };
const subs = new Set();
const set = (patch) => { snap = { ...snap, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getSnap = () => snap;

let inflight = null;

export async function refreshLive() {
  if (inflight) return inflight;
  // kunjungan baru: jangan tampilkan siaran lama, tunggu hasil pengecekan terbaru
  set({ status: 'loading', items: [], updatedAt: 0 });
  const ctl = new AbortController();
  const abort = setTimeout(() => ctl.abort(), 25000);
  inflight = (async () => {
    try {
      const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal: ctl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      if (!j || !Array.isArray(j.items)) throw new Error('Respons streaming tidak valid');
      // profil terakhir yang valid disimpan, jadi kartu profil langsung terisi saat halaman dibuka lagi
      const profile = j.profile || snap.profile || null;
      if (j.profile) saveProfile(j.profile);
      set({ status: 'ready', items: j.items, meta: j.meta || {}, profile, error: (j.meta && j.meta.error) || null, updatedAt: Date.now() });
      // Server baru saja mencatat live ini ke kalender; ambil ulang supaya Home/Jadwal langsung menampilkannya.
      if (j.items.length && j.meta && j.meta.calendar && j.meta.calendar.seen) refreshSchedule(true);
    } catch (e) {
      // Pertahankan data terakhir; hanya tandai error.
      set({ status: 'error', error: e && e.name === 'AbortError' ? 'Waktu habis' : (e && e.message) || 'Gagal memuat' });
    } finally {
      clearTimeout(abort);
      inflight = null;
    }
  })();
  return inflight;
}

/** Pakai di halaman Streaming: mengecek status live sekali saat halaman dibuka / di-refresh. */
export function useLive() {
  useEffect(() => { refreshLive(); }, []);
  return useSyncExternalStore(subscribe, getSnap, getSnap);
}

/* ---------- pembantu tampilan ---------- */
export function fmtCount(n) {
  if (n == null) return '-';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.0', '')}jt`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1).replace('.0', '')}rb`;
  return new Intl.NumberFormat('id-ID').format(n);
}

export function fmtViewers(n) {
  if (n == null) return '-';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.0', '')}jt`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1).replace('.0', '')}rb`;
  return new Intl.NumberFormat('id-ID').format(n);
}

export function fmtElapsed(startedAt, now = Date.now()) {
  if (!startedAt) return '';
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${p(m)}:${p(s % 60)}`;
}

/* ---------- pemuat hls.js (CDN, hanya saat player dibuka) ---------- */
const HLS_SRC = [
  'https://cdn.jsdelivr.net/npm/hls.js@1.6.16/dist/hls.min.js',
  'https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.13/hls.min.js',
];
let hlsPromise = null;
export function loadHls() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.Hls) return Promise.resolve(window.Hls);
  if (hlsPromise) return hlsPromise;
  const tryLoad = (i) => new Promise((resolve, reject) => {
    if (i >= HLS_SRC.length) return reject(new Error('hls.js gagal dimuat'));
    const s = document.createElement('script');
    s.src = HLS_SRC[i];
    s.async = true;
    s.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error('hls.js tidak valid')));
    s.onerror = () => { s.remove(); tryLoad(i + 1).then(resolve, reject); };
    document.head.appendChild(s);
  });
  hlsPromise = tryLoad(0).catch((e) => { hlsPromise = null; throw e; });
  return hlsPromise;
}

/* ---------- URL stream lewat proxy sendiri (/api/hls) ---------- */
function b64u(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export const proxiedUrl = (raw) => `/api/hls?u=${b64u(raw)}`;

/** Hangatkan koneksi + manifest sebelum tombol ditekan (fire-and-forget), supaya mulai putar lebih cepat. */
const warmed = new Set();
export function warmStream(item) {
  if (!item || !item.stream || warmed.has(item.stream)) return;
  warmed.add(item.stream);
  loadHls().catch(() => {});
  fetch(proxiedUrl(item.stream), { cache: 'no-store' }).then((r) => r.text()).catch(() => {});
}
