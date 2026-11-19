/* ============================================================================
   Kumpulan API key JKT48 Connect (rotasi otomatis) — sisi SERVER

   Tugas file ini: membaca BEBERAPA API key dari ENV, lalu memilih key yang masih punya kuota.
   Bila satu key kena 429 (kuota habis) atau 401 (ditolak), key itu "diistirahatkan" dan request
   diulang memakai key berikutnya, otomatis, tanpa terlihat oleh pengunjung.

   Cara mengisi ENV (pilih salah satu, boleh digabung):
     JKT48CONNECT_API_KEY=jkc_aaa...,jkc_bbb...,jkc_ccc...   (dipisah koma)
     JKT48CONNECT_API_KEYS=jkc_aaa...,jkc_bbb...              (dipisah koma / spasi / baris baru)
     JKT48CONNECT_API_KEY_2=jkc_bbb...   JKT48CONNECT_API_KEY_3=jkc_ccc...   (sampai _10)

   Key yang formatnya salah atau dobel diabaikan. Urutan pemakaian: sesuai urutan di atas.
============================================================================ */
const KEY_FORMAT = /^jkc_[a-f0-9]{40}$/;
const HOUR = 3600e3;

// Key yang sedang "istirahat" (kuota habis / ditolak) -> waktu (ms) kapan boleh dicoba lagi.
// Disimpan di level modul, jadi dibagi ke semua request selama instance server yang sama hidup.
const DOWN = new Map();

export function parseKeys(env = {}) {
  const raw = [env.JKT48CONNECT_API_KEY, env.JKT48CONNECT_API_KEYS];
  for (let i = 2; i <= 10; i++) raw.push(env[`JKT48CONNECT_API_KEY_${i}`]);
  const out = [];
  for (const r of raw) {
    for (const part of String(r == null ? '' : r).split(/[\s,;]+/)) {
      const k = part.trim();
      if (KEY_FORMAT.test(k) && !out.includes(k)) out.push(k);
    }
  }
  return out;
}

/**
 * @param env      ENV server
 * @param reserve  key dengan sisa kuota di bawah angka ini dipakai paling akhir (bila key lain masih ada)
 */
export function createKeyPool(env, reserve = 0) {
  const keys = parseKeys(env);
  const rem = new Map(); // sisa kuota terakhir yang terlihat, per key (hanya untuk satu klien/request)
  const isUp = (k) => (DOWN.get(k) || 0) <= Date.now();
  const isLow = (k) => rem.has(k) && rem.get(k) < reserve;

  return {
    keys,
    hasKey: keys.length > 0,

    /** Key berikutnya yang boleh dipakai (belum dicoba di request ini, tidak sedang istirahat). */
    next(tried = new Set()) {
      const cand = keys.filter((k) => !tried.has(k) && isUp(k));
      return cand.find((k) => !isLow(k)) || cand[0] || null;
    },

    note(key, remaining) {
      if (Number.isFinite(remaining)) rem.set(key, remaining);
    },

    /** Istirahatkan key sampai `resetsAt` (ISO) — atau `fallbackMs` bila tanggalnya tidak ada. */
    down(key, resetsAt, fallbackMs = HOUR) {
      const t = resetsAt ? Date.parse(resetsAt) : NaN;
      DOWN.set(key, Number.isFinite(t) && t > Date.now() ? t : Date.now() + fallbackMs);
    },

    /** Semua key yang masih aktif sudah hampir habis? */
    allLow() {
      const up = keys.filter(isUp);
      return up.length > 0 && up.every(isLow);
    },

    /** Kapan paling cepat ada key yang aktif lagi (ISO), untuk pesan error. */
    earliestReset() {
      const times = keys.map((k) => DOWN.get(k) || 0).filter((t) => t > Date.now());
      return times.length ? new Date(Math.min(...times)).toISOString() : undefined;
    },

    /** Ringkasan untuk pengecekan (tanpa membuka isi key). */
    info() {
      return { total: keys.length, available: keys.filter(isUp).length };
    },
  };
}