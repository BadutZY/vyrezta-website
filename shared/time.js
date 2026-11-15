/* ---------------------------------------------------------------
   Utilitas waktu. SEMUA tanggal jadwal dihitung dalam WIB (Asia/Jakarta, UTC+7)
   supaya hari di kalender sama untuk semua pengunjung, apa pun zona waktu perangkatnya.
   API JKT48 Connect memberi timestamp ISO UTC (akhiran Z).
---------------------------------------------------------------- */
export const WIB_OFFSET = 7 * 60 * 60 * 1000;

export const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const DOW_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const DOW_FULL = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const p2 = (n) => String(n).padStart(2, '0');

/** Pecah ISO / timestamp menjadi bagian-bagian waktu WIB. */
export function wib(input) {
  const t = typeof input === 'number' ? input : Date.parse(input);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t + WIB_OFFSET);
  return {
    ms: t,
    y: d.getUTCFullYear(),
    m: d.getUTCMonth(), // 0-11
    d: d.getUTCDate(),
    dow: d.getUTCDay(),
    hh: d.getUTCHours(),
    mm: d.getUTCMinutes(),
  };
}

/** Kunci hari 'YYYY-MM-DD' dalam WIB. */
export function dayKeyOf(input) {
  const w = wib(input);
  return w ? `${w.y}-${p2(w.m + 1)}-${p2(w.d)}` : '';
}

/** Kunci hari dari angka kalender (m = 0-11). */
export const dayKey = (y, m, d) => `${y}-${p2(m + 1)}-${p2(d)}`;

/** '19.00' (format Indonesia, sama seperti jkt48.com). */
export function timeLabel(input) {
  const w = wib(input);
  return w ? `${p2(w.hh)}.${p2(w.mm)}` : '';
}

/** 'Minggu, 22 November 2026' */
export function longDate(input) {
  const w = wib(input);
  return w ? `${DOW_FULL[w.dow]}, ${w.d} ${MONTHS_ID[w.m]} ${w.y}` : '';
}

/** Kunci bulan 'YYYY-MM' (WIB). */
export function monthKeyOf(input) {
  const w = wib(input);
  return w ? `${w.y}-${p2(w.m + 1)}` : '';
}
