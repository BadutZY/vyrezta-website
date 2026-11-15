/* ============================================================
   Replay live (YouTube) — store sisi browser

   - Mengambil GET /api/replay (1 video terbaru per playlist: IDN & Showroom).
   - Dicek saat halaman Streaming dibuka, lalu otomatis tiap 5 menit selama halaman terbuka,
     dan saat tab kembali aktif. Server yang menjaga kuota (cache), jadi aman.
   - Data terakhir dipertahankan saat pengecekan berikutnya gagal.
   ============================================================ */
import { useEffect, useSyncExternalStore } from 'react';

const ENDPOINT = '/api/replay';
const EVERY = 5 * 60e3;
const STALE = 2 * 60e3;

let snap = { status: 'idle', items: { idn: null, showroom: null }, errors: {}, error: null, updatedAt: 0 };
const subs = new Set();
const set = (patch) => { snap = { ...snap, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getSnap = () => snap;

let inflight = null;

export function refreshReplay() {
  if (inflight) return inflight;
  if (!snap.updatedAt) set({ status: 'loading' }); // sudah punya data -> perbarui diam-diam, tanpa kedip
  const ctl = new AbortController();
  const abort = setTimeout(() => ctl.abort(), 25000);
  inflight = (async () => {
    try {
      const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal: ctl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      if (!j || typeof j.items !== 'object') throw new Error('Respons replay tidak valid');
      const items = { idn: (j.items && j.items.idn) || null, showroom: (j.items && j.items.showroom) || null };
      const errors = { ...(j.errors || {}) };
      if (j.meta && j.meta.error) { errors.idn = errors.idn || j.meta.error; errors.showroom = errors.showroom || j.meta.error; }
      set({ status: 'ready', items, errors, error: null, updatedAt: Date.now() });
    } catch (e) {
      const msg = e && e.name === 'AbortError' ? 'Waktu habis' : (e && e.message) || 'Gagal memuat';
      set({ status: snap.updatedAt ? 'ready' : 'error', error: msg });
    } finally {
      clearTimeout(abort);
      inflight = null;
    }
  })();
  return inflight;
}

/** Pakai di halaman Streaming. */
export function useReplay() {
  useEffect(() => {
    refreshReplay();
    const timer = setInterval(refreshReplay, EVERY);
    const onVis = () => { if (!document.hidden && Date.now() - snap.updatedAt > STALE) refreshReplay(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  const s = useSyncExternalStore(subscribe, getSnap, getSnap);
  return { ...s, refresh: refreshReplay };
}

/** detik -> "1:02:03" / "12:03" */
export function fmtDuration(sec) {
  if (sec == null || !Number.isFinite(sec)) return '';
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
}
