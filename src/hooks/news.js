/* ============================================================================
   News — store sisi browser

   - Satu store bersama (modul-level) untuk halaman daftar DAN detail, jadi kartu yang diklik tampil
     seketika di halaman detail (judul, gambar, tanggal sudah ada) selagi isi lengkapnya dimuat.
   - Daftar tampil seketika dari localStorage (kunjungan sebelumnya), lalu disegarkan dari GET /api/news.
     Data yang sudah termuat TIDAK dihapus saat API gagal.
   - Detail di-cache di memori selama sesi; server juga meng-cache sehingga kuota API key hemat.
============================================================================ */
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { sanitizeNewsHtml } from './sanitize';

const LS_KEY = 'vyrezta-news-v1';
const ENDPOINT = '/api/news';
export const PER_PAGE = 12;
const REFRESH_MS = 60e3; // halaman News dibuka lagi setelah > 1 menit: segarkan (server tetap memakai cache-nya)
const POLL_MS = 2 * 60e3; // selama halaman News terbuka: cek berita baru tiap 2 menit

const valid = (i) => !!(i && i.id && i.title);
const ts = (i) => (i && i.date ? Date.parse(i.date) : NaN);

const numId = (i) => (/^\d+$/.test(String(i && i.id)) ? Number(i.id) : NaN);

/**
 * Selalu terbaru dulu, apa pun kategorinya:
 * 1) berita bertanggal diurutkan dari tanggal terbaru;
 * 2) tanggal yang sama (mis. sama-sama tanpa jam): ID numerik lebih besar = lebih baru;
 * 3) berita tanpa tanggal ditaruh setelah yang bertanggal, urutan asli API dipertahankan.
 */
function sortNews(list) {
  return list
    .map((it, idx) => ({ it, idx }))
    .sort((a, b) => {
      const x = ts(a.it);
      const y = ts(b.it);
      const hx = Number.isFinite(x);
      const hy = Number.isFinite(y);
      if (hx !== hy) return hx ? -1 : 1;
      if (hx && x !== y) return y - x;
      const nx = numId(a.it);
      const ny = numId(b.it);
      if (Number.isFinite(nx) && Number.isFinite(ny) && nx !== ny) return ny - nx;
      return a.idx - b.idx;
    })
    .map((r) => r.it);
}

function readLocal() {
  try {
    const j = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (j && Array.isArray(j.items)) return { items: j.items.filter(valid), savedAt: j.savedAt || null };
  } catch (e) { /* localStorage tidak tersedia / rusak */ }
  return { items: [], savedAt: null };
}
function writeLocal(items) {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), items: items.slice(0, 48) })); } catch (e) { /* penuh / diblokir */ }
}

const local = readLocal();
let snap = {
  items: sortNews(local.items),
  status: 'idle', // idle | loading | ready | error
  loadingMore: false,
  error: null,
  page: 0,
  hasMore: true,
  total: null,
  stale: false,
  syncedAt: local.savedAt,
};
const subs = new Set();
const set = (patch) => {
  snap = { ...snap, ...patch };
  subs.forEach((f) => f());
};
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getSnap = () => snap;

async function request(query, signal) {
  const qs = new URLSearchParams(query).toString();
  const res = await fetch(`${ENDPOINT}?${qs}`, { headers: { Accept: 'application/json' }, signal });
  let j = null;
  try { j = await res.json(); } catch (e) { /* bukan JSON */ }
  if (!res.ok || !j || j.ok === false) {
    const err = new Error((j && j.message) || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return j;
}

function mergeItems(current, incoming) {
  const map = new Map(current.map((i) => [i.id, i]));
  let added = 0;
  for (const it of incoming) {
    if (!valid(it)) continue;
    if (!map.has(it.id)) added++;
    map.set(it.id, { ...(map.get(it.id) || {}), ...it });
  }
  return { items: sortNews([...map.values()]), added };
}

let loading = null;
let loadedAt = 0;

async function loadFirst() {
  if (loading) return loading;
  set({ status: 'loading', error: null });
  loading = (async () => {
    const ctl = new AbortController();
    const abort = setTimeout(() => ctl.abort(), 25000);
    try {
      const j = await request({ page: 1, perpage: PER_PAGE }, ctl.signal);
      const { items } = mergeItems(snap.items, j.items || []);
      const m = j.meta || {};
      writeLocal(items);
      loadedAt = Date.now();
      set({
        items, status: 'ready', error: m.error || null, page: Math.max(1, snap.page || 1), hasMore: m.hasMore !== false,
        total: m.total ?? null, stale: !!m.stale, syncedAt: Date.now(),
      });
    } catch (e) {
      set({ status: 'error', error: e && e.name === 'AbortError' ? 'Waktu habis' : (e && e.message) || 'Gagal memuat' });
    } finally {
      clearTimeout(abort);
      loading = null;
    }
  })();
  return loading;
}

async function loadMore() {
  if (snap.loadingMore || !snap.hasMore || snap.status === 'loading') return;
  const next = Math.max(1, snap.page) + 1;
  set({ loadingMore: true });
  try {
    const j = await request({ page: next, perpage: PER_PAGE });
    const { items, added } = mergeItems(snap.items, j.items || []);
    const m = j.meta || {};
    writeLocal(items);
    // API yang mengabaikan ?page= akan memberi item yang sama lagi: anggap sudah habis.
    set({ items, page: next, hasMore: added > 0 && m.hasMore !== false, total: m.total ?? snap.total, loadingMore: false });
  } catch (e) {
    set({ loadingMore: false, error: (e && e.message) || 'Gagal memuat berita lainnya' });
  }
}

let started = false;
function start() {
  if (typeof window === 'undefined') return;
  if (!started) {
    started = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - loadedAt > REFRESH_MS) loadFirst();
    });
  }
  // setiap halaman News dibuka: segarkan bila data belum ada atau sudah > 3 menit
  if (snap.status === 'idle' || snap.status === 'error' || Date.now() - loadedAt > REFRESH_MS) loadFirst();
}

/** Daftar berita (+ muat lebih banyak). Memulai pengambilan data saat pertama dipakai. */
export function useNewsList() {
  useEffect(start, []);
  // berita baru langsung masuk ke posisi paling atas tanpa perlu muat ulang halaman
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && !loading) loadFirst();
    }, POLL_MS);
    return () => clearInterval(t);
  }, []);
  const s = useSyncExternalStore(subscribe, getSnap, getSnap);
  return { ...s, reload: loadFirst, loadMore };
}

/* ---------------------------------------------------------------------------
   Detail
--------------------------------------------------------------------------- */
const DETAIL = new Map(); // id -> { item, body: {html,text,images} }

/** Berita ringkas dari daftar (bila sudah ada), tanpa memicu pengambilan data. */
export const peekNews = (id) => snap.items.find((i) => i.id === id) || (DETAIL.get(id) && DETAIL.get(id).item) || null;

/**
 * Detail satu berita. `item` langsung berisi data kartu (bila ada) lalu dilengkapi isi lengkap.
 * status: loading | ready | error | missing
 */
export function useNewsDetail(id) {
  const [state, setState] = useState(() => {
    const hit = DETAIL.get(id);
    return hit ? { status: 'ready', item: hit.item, body: hit.body, error: null } : { status: 'loading', item: peekNews(id), body: null, error: null };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    const hit = DETAIL.get(id);
    if (hit) { setState({ status: 'ready', item: hit.item, body: hit.body, error: null }); return undefined; }
    setState((s) => ({ status: 'loading', item: peekNews(id) || (s.item && s.item.id === id ? s.item : null), body: null, error: null }));
    const ctl = new AbortController();
    const abort = setTimeout(() => ctl.abort(), 25000);
    request({ id }, ctl.signal)
      .then((j) => {
        if (!live) return;
        const item = j.item;
        const body = sanitizeNewsHtml(item.html);
        const merged = { ...(peekNews(id) || {}), ...item };
        if (!(j.meta && j.meta.stale)) DETAIL.set(id, { item: merged, body });
        setState({ status: 'ready', item: merged, body, error: null });
      })
      .catch((e) => {
        if (!live) return;
        const missing = e && e.status === 404;
        setState((s) => ({ status: missing ? 'missing' : 'error', item: s.item || peekNews(id), body: null, error: e && e.name === 'AbortError' ? 'Waktu habis' : (e && e.message) || 'Gagal memuat' }));
      })
      .finally(() => clearTimeout(abort));
    return () => { live = false; ctl.abort(); clearTimeout(abort); };
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}

/** Berita terkait + sebelumnya/berikutnya dari daftar yang sudah termuat. */
export function useRelated(id, category) {
  const { items } = useNewsList();
  return useMemo(() => {
    const idx = items.findIndex((i) => i.id === id);
    const others = items.filter((i) => i.id !== id);
    const same = category ? others.filter((i) => i.category === category) : [];
    const rest = others.filter((i) => !same.includes(i));
    return {
      related: [...same, ...rest].slice(0, 3),
      newer: idx > 0 ? items[idx - 1] : null, // daftar terbaru-dulu: indeks lebih kecil = lebih baru
      older: idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null,
    };
  }, [items, id, category]);
}
