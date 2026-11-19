/* ============================================================
   Social Media Kimmy — store sisi browser

   - Satu store bersama (modul-level). Tampil seketika dari localStorage (kunjungan sebelumnya),
     lalu disinkronkan ke GET /api/sosmed (server kita -> JKT48 Connect; API key hanya di server).
   - Postingan yang sudah pernah termuat TIDAK dihapus saat API gagal / kosong.
   - Tab yang sedang terbuka mengecek ulang tiap 10 menit (hanya saat tab terlihat).
   ============================================================ */
import { useEffect, useSyncExternalStore } from 'react';

const LS_KEY = 'vyrezta-kimmy-social-v1';
const ENDPOINT = '/api/sosmed';
const PLATFORMS = ['x', 'tiktok'];
const EVERY = 10 * 60e3;

const valid = (p) => !!(p && typeof p === 'object' && p.url && /^https?:\/\//.test(p.url));

function pickValid(posts) {
  const out = {};
  if (posts && typeof posts === 'object') for (const k of PLATFORMS) if (valid(posts[k])) out[k] = posts[k];
  return out;
}

function readLocal() {
  try {
    const j = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (j && j.posts) return { posts: pickValid(j.posts), syncedAt: j.syncedAt || null };
  } catch (e) { /* localStorage tidak tersedia / rusak: abaikan */ }
  return { posts: {}, syncedAt: null };
}

function writeLocal(posts, syncedAt) {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, posts, syncedAt })); } catch (e) { /* penuh / diblokir */ }
}

const local = typeof window === 'undefined' ? { posts: {}, syncedAt: null } : readLocal();
let snap = { posts: local.posts, status: 'idle', syncedAt: local.syncedAt, error: null }; // status: idle | loading | ready | error
const subs = new Set();
const set = (patch) => {
  snap = { ...snap, ...patch };
  subs.forEach((f) => f());
};
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getSnap = () => snap;

let started = false;
let loadedAt = 0;

async function load() {
  set({ status: 'loading' });
  const ctl = new AbortController();
  const abort = setTimeout(() => ctl.abort(), 35000);
  try {
    const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!j || typeof j.posts !== 'object') throw new Error('Respons sosmed tidak valid');
    const meta = j.meta || {};
    // Per platform: pakai yang baru dari server; bila server tidak punya, pertahankan salinan lama.
    const posts = { ...snap.posts, ...pickValid(j.posts) };
    const syncedAt = meta.syncedAt || Date.now();
    writeLocal(posts, syncedAt);
    loadedAt = Date.now();
    set({ posts, status: 'ready', syncedAt, error: meta.error || null });
    if (meta.error && typeof console !== 'undefined') console.warn('[Social Media] ', meta.error);
  } catch (e) {
    set({ status: 'error', error: e && e.name === 'AbortError' ? 'Waktu habis' : e.message || 'Gagal memuat' });
  } finally {
    clearTimeout(abort);
  }
}

export function refreshSocial() { return load(); }

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  load();
  const tick = () => { if (document.visibilityState === 'visible' && Date.now() - loadedAt > EVERY) load(); };
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 60e3);
}

/** Postingan terbaru Kimmy per platform ({ x, tiktok }), dari API + salinan lokal. */
export function useKimmySocial() {
  useEffect(start, []);
  return useSyncExternalStore(subscribe, getSnap, getSnap);
}
