/* ---------------------------------------------------------------------------
   Helper News — dipakai SERVER (server/news.js) dan BROWSER (src/pages/schedule/news/js/news.js, sanitize.js).
   Tidak bergantung pada DOM / Node, jadi aman di kedua sisi.
--------------------------------------------------------------------------- */
import { WIB_OFFSET } from './time.js';

export const SITE_ORIGIN = 'https://jkt48.com';

const MONTH_NAMES = {
  jan: 0, januari: 0, january: 0,
  feb: 1, februari: 1, february: 1,
  mar: 2, maret: 2, march: 2,
  apr: 3, april: 3,
  mei: 4, may: 4,
  jun: 5, juni: 5, june: 5,
  jul: 6, juli: 6, july: 6,
  agu: 7, agt: 7, agustus: 7, aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  okt: 9, oktober: 9, oct: 9, october: 9,
  nov: 10, november: 10,
  des: 11, desember: 11, dec: 11, december: 11,
};

/** Tanggal WIB (tanpa jam bila tidak ada) -> ISO UTC. */
function fromWib(y, m, d, hh = 0, mm = 0) {
  const t = Date.UTC(y, m, d, hh, mm) - WIB_OFFSET;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/**
 * Menerima ISO, timestamp (detik / milidetik), '2026.11.15', '15/11/2026', '15 November 2026', dll.
 * Tanggal tanpa zona waktu dianggap WIB (sama seperti jkt48.com). Mengembalikan ISO UTC atau null.
 */
export function parseNewsDate(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') {
    const ms = v < 1e12 ? v * 1000 : v;
    return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
  }
  const s = String(v).trim();
  if (!s) return null;
  if (/^\d{10,13}$/.test(s)) return parseNewsDate(Number(s));
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const t = Date.parse(s);
    return Number.isFinite(t) ? new Date(t).toISOString() : null;
  }
  let m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T]+(\d{1,2})[:.](\d{2}))?/);
  if (m) return fromWib(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  m = s.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})(?:[ T,]+(\d{1,2})[:.](\d{2}))?/);
  if (m) return fromWib(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0));
  m = s.match(/(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})(?:[ ,]+(\d{1,2})[:.](\d{2}))?/);
  if (m) {
    const mon = MONTH_NAMES[m[2].toLowerCase()];
    if (mon != null) return fromWib(+m[3], mon, +m[1], +(m[4] || 0), +(m[5] || 0));
  }
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/** Host gambar yang boleh dilewatkan proxy /api/media (jkt48.com menolak hotlink). */
export const isMediaHost = (host) => /(^|\.)jkt48\.com$/i.test(host) || /(^|\.)jkt48connect\.app$/i.test(host);

/** URL relatif / protocol-relative -> absolut. Hanya http(s) yang lolos; selain itu ''. */
export function absUrl(u, base = SITE_ORIGIN) {
  if (u == null) return '';
  const s = String(u).trim();
  if (!s || /^(javascript|data|vbscript|blob):/i.test(s)) return '';
  try {
    const url = new URL(s.startsWith('//') ? `https:${s}` : s, base);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch (e) {
    return '';
  }
}

/** Gambar milik jkt48.com dilewatkan proxy server agar tidak ditolak hotlink protection. */
export function proxyImage(u) {
  const abs = absUrl(u);
  if (!abs) return '';
  try {
    const url = new URL(abs);
    if (/(^|\.)jkt48\.com$/i.test(url.hostname)) return `/api/media?url=${encodeURIComponent(url.toString())}`;
  } catch (e) { /* abaikan */ }
  return abs;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

export function decodeEntities(s) {
  return String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    const v = ENT[e.toLowerCase()];
    return v != null ? v : m;
  });
}

/** HTML -> teks polos (tanpa DOM). */
export function stripHtml(html) {
  return decodeEntities(
    String(html == null ? '' : html)
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|li|h[1-6]|tr|blockquote)>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
  ).replace(/\s+/g, ' ').trim();
}

/** Potong di batas kata. */
export function clip(text, max = 180) {
  const t = String(text || '').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:!?-]+$/, '')}…`;
}

/** Perkiraan waktu baca (menit), ~200 kata/menit. */
export function readingMinutes(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Tanggal ringkas '15 Nov 2026' (WIB). */
export function shortDate(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const d = new Date(t + WIB_OFFSET);
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getUTCDate()} ${M[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** 'Hari ini', 'Kemarin', '3 hari lalu', '2 minggu lalu', ... ('' bila lebih dari ±1 tahun / tidak valid). */
export function relativeDay(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const day = (ms) => Math.floor((ms + WIB_OFFSET) / 86400e3);
  const diff = day(now) - day(t);
  if (diff < 0) return '';
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Kemarin';
  if (diff < 7) return `${diff} hari lalu`;
  if (diff < 30) return `${Math.floor(diff / 7)} minggu lalu`;
  if (diff < 365) return `${Math.floor(diff / 30)} bulan lalu`;
  return '';
}
