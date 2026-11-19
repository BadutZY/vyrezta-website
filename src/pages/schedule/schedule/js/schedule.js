/* ============================================================
   Jadwal Kimmy — store sisi browser

   - Satu store bersama (modul-level) untuk Kalender di Home DAN halaman Jadwal, jadi data
     keduanya selalu sama.
   - Tampil seketika dari localStorage (tersimpan dari kunjungan sebelumnya), lalu disinkronkan
     ke GET /api/jadwal. Data yang sudah pernah termuat TIDAK dihapus saat API gagal / kosong.
   - Satu-satunya yang boleh hilang dari salinan lokal: show MENDATANG yang oleh server (setelah
     sinkronisasi lengkap) dinyatakan tidak lagi memuat Kimmy (mis. member diganti).
   ============================================================ */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { events as manualEvents } from '../data/calendar';
import { dayKeyOf, timeLabel, wib } from '../../../../../shared/time.js';


const LS_KEY = 'vyrezta-kimmy-schedule-v1';
const ENDPOINT = '/api/jadwal';
const HOUR = 3600e3;

const valid = (i) => !!(i && i.id && i.startAt && i.dayKey && i.title);
const byStart = (a, b) => Date.parse(a.startAt) - Date.parse(b.startAt);

function readLocal() {
  try {
    const j = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (j && Array.isArray(j.items)) return { items: j.items.filter(valid).sort(byStart), syncedAt: j.syncedAt || null };
  } catch (e) { /* localStorage tidak tersedia / rusak: abaikan */ }
  return { items: [], syncedAt: null };
}

function writeLocal(items, syncedAt) {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, items, syncedAt })); } catch (e) { /* penuh / diblokir */ }
}

const local = readLocal();
let snap = {
  items: local.items,
  status: 'idle', // idle | loading | ready | error
  syncedAt: local.syncedAt,
  error: null,
  storage: null,
  complete: false,
};
const subs = new Set();
const set = (patch) => {
  snap = { ...snap, ...patch };
  subs.forEach((f) => f());
};
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getSnap = () => snap;

function merge(current, fromServer, complete) {
  const map = new Map(current.map((i) => [i.id, i]));
  const seen = new Set();
  for (const it of fromServer) { map.set(it.id, it); seen.add(it.id); }
  if (complete) {
    const now = Date.now();
    for (const [id, it] of map) if (!seen.has(id) && Date.parse(it.startAt) > now) map.delete(id);
  }
  return [...map.values()].sort(byStart);
}

let started = false;
let timer = 0;
let loadedAt = 0;

async function load(attempt = 0, bust = false) {
  clearTimeout(timer);
  set({ status: 'loading' });
  const ctl = new AbortController();
  const abort = setTimeout(() => ctl.abort(), 35000);
  try {
    // ?r= hanya saat melanjutkan sinkronisasi awal, supaya tidak tertahan cache CDN.
    const res = await fetch(attempt || bust ? `${ENDPOINT}?r=${Date.now()}` : ENDPOINT, { headers: { Accept: 'application/json' }, signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!j || !Array.isArray(j.items)) throw new Error('Respons jadwal tidak valid');
    const meta = j.meta || {};
    const items = merge(snap.items, j.items.filter(valid), !!meta.complete);
    const syncedAt = meta.syncedAt || Date.now();
    writeLocal(items, syncedAt);
    loadedAt = Date.now();
    set({ items, status: 'ready', syncedAt, error: meta.error || meta.storageError || null, storage: meta.storage || null, complete: !!meta.complete });
    if (meta.error && typeof console !== 'undefined') console.warn('[Jadwal] ', meta.error);
    // Sinkronisasi awal bisa butuh beberapa putaran (server membatasi jumlah request per putaran).
    if (meta.complete === false && !meta.error && attempt < 6) timer = setTimeout(() => load(attempt + 1), 5000);
  } catch (e) {
    set({ status: 'error', error: e && e.name === 'AbortError' ? 'Waktu habis' : e.message || 'Gagal memuat' });
  } finally {
    clearTimeout(abort);
  }
}

/** Muat ulang jadwal. `fresh` melewati cache CDN (dipakai saat live baru terdeteksi). */
export function refreshSchedule(fresh = false) { return load(0, fresh); }

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  load(0);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - loadedAt > 10 * 60e3) load(0);
  });
  // Selama ada live Kimmy yang sedang berlangsung, perbarui tiap 3 menit supaya status & penutupnya akurat.
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - loadedAt < 170e3) return;
    const now = Date.now();
    if (snap.items.some((i) => i.kind === 'live' && endOf(i) > now - 10 * 60e3)) load(0, true);
  }, 60e3);
}

/** Jadwal Kimmy dari API (+ salinan lokal). Memulai sinkronisasi saat pertama dipakai. */
export function useKimmySchedule() {
  useEffect(start, []);
  return useSyncExternalStore(subscribe, getSnap, getSnap);
}

/* ---------- kegiatan manual (src/pages/schedule/schedule/data/calendar.js) ---------- */
const manual = Object.entries(manualEvents || {}).map(([k, e]) => ({
  id: `cm-${k}`,
  kind: 'community',
  title: e.title,
  timeText: e.time || '',
  place: e.place || '',
  dayKey: k,
  startAt: `${k}T00:00:00+07:00`,
}));

/** Semua item untuk kalender: jadwal Kimmy (API) + kegiatan komunitas manual. */
export function useCalendarItems() {
  const s = useKimmySchedule();
  const items = useMemo(() => [...s.items, ...manual], [s.items]);
  return { ...s, kimmy: s.items, items };
}

/** Jam dinding, diperbarui tiap `ms`. */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/* ---------- pembantu tampilan ---------- */
export const endOf = (it) => (it.endAt ? Date.parse(it.endAt) : Date.parse(it.startAt) + 2 * HOUR);

/** live | today | upcoming | done */
export function statusOf(it, now = Date.now()) {
  const s = Date.parse(it.startAt);
  if (now > endOf(it)) return 'done';
  if (now >= s) return 'live';
  return dayKeyOf(now) === it.dayKey ? 'today' : 'upcoming';
}

export function teamLabel(team) {
  const t = String(team || '').trim();
  if (!t) return '';
  return /^jkt48$/i.test(t) ? 'Team JKT48' : `Team ${t.charAt(0).toUpperCase()}${t.slice(1).toLowerCase()}`;
}

export const kindLabel = (k) => (k === 'theater' ? 'Theater' : k === 'event' ? 'Event' : k === 'live' ? 'Live Streaming' : 'Kegiatan');

/** "19.00 WIB" atau teks bebas untuk kegiatan manual. */
export const whenLabel = (it) => (it.kind === 'community' ? it.timeText : it.kind === 'live' ? '' : `${timeLabel(it.startAt)} WIB`);

export function relativeDays(it, now = Date.now()) {
  const a = wib(now);
  const b = wib(it.startAt);
  if (!a || !b) return '';
  const days = Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / 86400e3);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  if (days > 1) return `${days} hari lagi`;
  if (days === -1) return 'Kemarin';
  return `${-days} hari lalu`;
}

/** Unduh file .ics (Google Calendar / Apple Calendar / Outlook) untuk satu show. */
export function downloadICS(it) {
  const z = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const others = (it.members || []).filter((m) => !it.kimmy || m.name !== it.kimmy.name).map((m) => m.name);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VYREZTA//Jadwal Kimmy//ID', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${it.id}@vyrezta`,
    `DTSTAMP:${z(Date.now())}`,
    `DTSTART:${z(Date.parse(it.startAt))}`,
    `DTEND:${z(endOf(it))}`,
    `SUMMARY:${esc(`${it.title} (Kimmy)`)}`,
    `LOCATION:${esc(it.place)}`,
    `DESCRIPTION:${esc([teamLabel(it.team), others.length ? `Tampil bersama: ${others.join(', ')}` : '', it.url].filter(Boolean).join('\n'))}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `kimmy-${it.dayKey}-${String(it.srcId || it.id).toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
