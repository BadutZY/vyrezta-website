/* ============================================================================
   Social Media Kimmy (X, TikTok) — sisi SERVER

   Tugas file ini:
   1. Memanggil JKT48 Connect API dengan API key dari ENV (tidak pernah dikirim ke browser):
        GET /api/x/tweets          ?member=&limit=&include_replies=false
        GET /api/tiktok/posts      ?member=&limit=
      Semua route itu hanya MEMBACA arsip collector JKT48 Connect (tidak memicu scraping baru).
   2. Memilih SATU postingan paling baru per platform, lalu mengembalikannya ke browser
      (browser membuat embed resmi X / TikTok dari link postingan itu).
   3. Menyimpan hasil di cache memori + header CDN, supaya kuota API key hemat.
   4. TikTok: yang ditampilkan SELALU yang paling baru. Server memeriksa lewat oEmbed resmi TikTok (tanpa API key)
      apakah video itu bisa di-embed; bila tidak, browser menampilkan kartu thumbnail + tombol putar
      (bukan pemutar yang menampilkan "Unable to load player").

   Dipakai oleh:
   - api/sosmed.js     (Vercel Serverless Function, produksi)
   - vite.config.js    (middleware dev, `npm run dev`)

   ENV yang dibaca:
     JKT48CONNECT_API_KEY   wajib   (jkc_ + 40 hex) — sama dengan yang dipakai Jadwal. Boleh lebih dari satu
                            (dipisah koma); otomatis pindah key bila kuota habis (lihat server/apiKeys.js)
     SOSMED_CACHE_MIN       opsional, default 30 (menit). Jeda minimal antar-ambil data ke JKT48 Connect.
     SOSMED_X_MEMBER        opsional, ganti pengenal member di X       (default: slug Kimmy, lalu Kimmy_JKT48)
     SOSMED_TIKTOK_MEMBER   opsional, ganti pengenal member di TikTok (default: slug Kimmy, lalu jkt48.kimmy)

   Hemat kuota: satu putaran = 2 request (satu per platform). Dengan cache 30 menit, paling banyak
   ±2.900 request/bulan bila situs selalu ramai; kunjungan di antara dua putaran dilayani dari cache.
============================================================================ */
import { KIMMY } from '../shared/kimmy.js';
import { createKeyPool } from './apiKeys.js';

const BASE = 'https://api.jkt48connect.app';
const HOUR = 3600e3;

export const SOCIAL_CFG = {
  cacheMin: 30, // jeda minimal antar-ambil data (menit) — bisa ditimpa ENV SOSMED_CACHE_MIN
  listLimit: 25, // berapa posting terbaru yang diminta per platform (lalu dipilih yang paling baru & valid)
  requestTimeoutMs: 12e3,
};

const enc = encodeURIComponent;
const str = (v) => (v == null ? '' : String(v).trim());
const truthy = (...vals) => vals.some((v) => v === true || v === 1 || v === 'true');

class ApiError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    Object.assign(this, extra);
  }
}

/* ---------------------------------------------------------------------------
   Konfigurasi platform
   `members`: pengenal member yang dicoba berurutan (API menerima slug / username / nama panggilan).
--------------------------------------------------------------------------- */
function platformsFor(env) {
  const list = (envKey, ...defaults) => [str(env[envKey]), ...defaults].filter(Boolean);
  return {
    x: {
      path: '/api/x/tweets',
      query: { include_replies: 'false' },
      members: list('SOSMED_X_MEMBER', KIMMY.slug, 'Kimmy_JKT48'),
    },
    tiktok: {
      path: '/api/tiktok/posts',
      query: {},
      members: list('SOSMED_TIKTOK_MEMBER', KIMMY.slug, 'jkt48.kimmy'),
    },
  };
}

/* ---------------------------------------------------------------------------
   Klien JKT48 Connect (header X-API-Key, timeout, 401/429 dikenali)
--------------------------------------------------------------------------- */
function makeClient(env) {
  const pool = createKeyPool(env);
  const hasKey = pool.hasKey;
  const state = { remaining: null, keys: pool.keys.length };

  async function request(key, url) {
    let res;
    try {
      res = await fetch(url, {
        headers: { 'X-API-Key': key, Accept: 'application/json' },
        signal: AbortSignal.timeout(SOCIAL_CFG.requestTimeoutMs),
      });
    } catch (e) {
      throw new ApiError(0, 'Tidak bisa menghubungi JKT48 Connect.');
    }
    const rem = res.headers.get('X-RateLimit-Remaining');
    if (rem != null && rem !== '') {
      state.remaining = Number(rem);
      pool.note(key, Number(rem));
    }

    if (res.status === 401) throw new ApiError(401, 'API key JKT48 Connect ditolak (tidak valid / dicabut).');
    if (res.status === 429) {
      const body = await res.json().catch(() => null);
      throw new ApiError(429, 'Kuota bulanan API key JKT48 Connect habis.', { resetsAt: body && body.resets_at });
    }
    if (res.status === 404 || res.status === 400) throw new ApiError(res.status, 'Member tidak ditemukan di platform ini.');
    if (!res.ok) throw new ApiError(res.status, `JKT48 Connect HTTP ${res.status}`);
    try {
      return await res.json();
    } catch (e) {
      throw new ApiError(502, 'Respons JKT48 Connect bukan JSON.');
    }
  }

  async function get(path, query = {}) {
    if (!hasKey) throw new ApiError(401, 'JKT48CONNECT_API_KEY belum diatur atau formatnya salah (harus jkc_ + 40 karakter hex).');
    const url = new URL(path, BASE);
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));

    // Kuota habis (429) / ditolak (401) -> istirahatkan key itu, lanjut ke key berikutnya.
    const tried = new Set();
    let lastErr = null;
    for (;;) {
      const key = pool.next(tried);
      if (!key) {
        throw lastErr || new ApiError(429, 'Kuota semua API key JKT48 Connect habis.', { resetsAt: pool.earliestReset() });
      }
      tried.add(key);
      try {
        return await request(key, url);
      } catch (e) {
        if (e.status === 429) { pool.down(key, e.resetsAt); lastErr = e; continue; }
        if (e.status === 401) { pool.down(key, null); lastErr = e; continue; }
        throw e;
      }
    }
  }
  return { get, hasKey, state, pool };
}

/* ---------------------------------------------------------------------------
   Normalisasi respons
   Nama pembungkus array tidak dijamin (tweets / posts / ...), jadi dibaca secara longgar.
--------------------------------------------------------------------------- */
function listOf(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const k of ['tweets', 'posts', 'items', 'data', 'results']) if (Array.isArray(data[k])) return data[k];
  for (const v of Object.values(data)) if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') return v;
  return [];
}

const isoOrNull = (v) => {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' || /^\d{9,13}$/.test(String(v)) ? Number(v) : NaN;
  const t = Number.isFinite(n) ? (n < 1e11 ? n * 1000 : n) : Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};

/** Thumbnail siap pakai dari arsip media API (status "ready"), untuk kartu cadangan. */
function thumbOf(p) {
  const m = p && p.media;
  if (!m || typeof m !== 'object') return null;
  const cands = [m.thumbnail, Array.isArray(m.images) ? m.images[0] : null, Array.isArray(m.items) && m.items[0] ? m.items[0].thumbnail || m.items[0] : null];
  for (const c of cands) {
    if (c && typeof c === 'object' && c.status === 'ready' && /^https?:\/\//.test(str(c.url))) return str(c.url);
    if (typeof c === 'string' && /^https?:\/\//.test(c)) return c;
  }
  return null;
}

const handleOf = (p) => str(p && p.author && (p.author.username || p.author.screen_name || p.author.handle || p.author.name)).replace(/^@/, '');

function buildUrl(platform, p, id, shortcode) {
  const raw = str(p.url || p.permalink || p.link);
  if (/^https?:\/\//.test(raw)) return raw;
  if (platform === 'x') return id ? `https://x.com/i/status/${id}` : '';
  if (platform === 'tiktok') {
    const h = handleOf(p);
    return id && h ? `https://www.tiktok.com/@${h}/video/${id}` : '';
  }
  return '';
}

/** Buang balasan & repost di X (hanya postingan milik Kimmy yang ditampilkan). */
function notOwnX(p, url) {
  if (truthy(p.is_reply, p.isReply, p.reply, p.is_repost, p.isRepost, p.repost, p.is_retweet, p.isRetweet, p.retweet)) return true;
  if (str(p.in_reply_to_status_id || p.in_reply_to || p.reply_to)) return true;
  if (/^RT @/.test(str(p.text))) return true;
  const urlHandle = (url.match(/(?:x|twitter)\.com\/([^/?#]+)\/status/i) || [])[1];
  const author = handleOf(p);
  if (urlHandle && urlHandle.toLowerCase() !== 'i' && author && !/\s/.test(author) && urlHandle.toLowerCase() !== author.toLowerCase()) return true;
  return false;
}

function normalize(platform, p) {
  if (!p || typeof p !== 'object') return null;
  const id = str(p.id || p.tweet_id || p.post_id || p.pk);
  const shortcode = str(p.shortcode || p.code);
  const url = buildUrl(platform, p, id, shortcode);
  if (!url || (!id && !shortcode)) return null;
  if (platform === 'x' && notOwnX(p, url)) return null;
  return {
    platform,
    id: id || shortcode,
    url,
    shortcode: shortcode || null,
    text: str(p.text || p.caption || p.description).slice(0, 280),
    createdAt: isoOrNull(p.created_at || p.createdAt || p.timestamp || p.taken_at),
    thumb: thumbOf(p),
  };
}

const isNum = (s) => /^\d+$/.test(s);
function newer(a, b) {
  // ID X & TikTok memuat waktu (snowflake) -> ID terbesar = paling baru.
  const ta = a.createdAt ? Date.parse(a.createdAt) : NaN;
  const tb = b.createdAt ? Date.parse(b.createdAt) : NaN;
  if (isNum(a.id) && isNum(b.id)) {
    const x = BigInt(a.id);
    const y = BigInt(b.id);
    return x === y ? 0 : x > y ? -1 : 1;
  }
  if (Number.isFinite(ta) && Number.isFinite(tb)) return tb - ta;
  return 0;
}

/* ---------------------------------------------------------------------------
   Pemeriksaan embed TikTok (oEmbed resmi, tanpa API key)
   200 = publik & bisa di-embed; 400/404 = dihapus / privat / embed dimatikan; lainnya = tidak pasti.
--------------------------------------------------------------------------- */
const VERDICT = (globalThis.__vyrezta_tiktok_verdict ||= new Map()); // url -> { ok, thumb, at }
const VERDICT_OK_MS = 6 * HOUR;
const VERDICT_BAD_MS = 1 * HOUR;

/** true = bisa di-embed, false = pasti tidak bisa, null = tidak diketahui (jaringan / TikTok sedang error). */
async function tiktokEmbeddable(url) {
  const hit = VERDICT.get(url);
  if (hit && Date.now() - hit.at < (hit.ok ? VERDICT_OK_MS : VERDICT_BAD_MS)) return hit;
  let res;
  try {
    res = await fetch(`https://www.tiktok.com/oembed?url=${enc(url)}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; VyreztaBot/1.0)' },
      signal: AbortSignal.timeout(8e3),
    });
  } catch (e) {
    return { ok: null, thumb: null };
  }
  if (res.status === 400 || res.status === 404) {
    const v = { ok: false, thumb: null, at: Date.now() };
    VERDICT.set(url, v);
    return v;
  }
  if (!res.ok) return { ok: null, thumb: null };
  let j = null;
  try { j = await res.json(); } catch (e) { /* abaikan */ }
  // Respons 200 tanpa "html" berarti TikTok tidak menyediakan embed untuk postingan ini.
  const ok = !!(j && (j.html || j.embed_product_id || j.title != null));
  const thumb = j && /^https?:\/\//.test(str(j.thumbnail_url)) ? str(j.thumbnail_url) : null;
  const v = { ok, thumb, at: Date.now() };
  VERDICT.set(url, v);
  if (VERDICT.size > 200) VERDICT.delete(VERDICT.keys().next().value);
  return v;
}

const isTikTokVideo = (p) => /\/video\/\d+/.test(p.url);

/** Selalu postingan TikTok PALING BARU. Bila TikTok memastikan video itu tidak bisa di-embed,
    ditandai `embeddable: false` agar browser menampilkan kartu thumbnail + tombol putar (bukan pemutar yang error). */
async function pickTikTok(posts) {
  const p = posts[0];
  if (!p) return null;
  if (!isTikTokVideo(p)) return { ...p, embeddable: false }; // postingan foto: tidak bisa diputar di pemutar video
  const v = await tiktokEmbeddable(p.url);
  return { ...p, thumb: p.thumb || v.thumb || null, embeddable: v.ok !== false };
}

/** Ambil postingan terbaru satu platform; coba pengenal member berikutnya bila kosong / tidak ditemukan. */
async function latestFor(api, platform, cfg) {
  let lastErr = null;
  for (const member of cfg.members) {
    try {
      const data = await api.get(cfg.path, { member, limit: SOCIAL_CFG.listLimit, ...cfg.query });
      const raw = listOf(data);
      const posts = raw.map((p) => normalize(platform, p)).filter(Boolean).sort(newer);
      ST.debug[platform] = { member, diterima: raw.length, dipakai: posts.length, terbaru: posts[0] ? { id: posts[0].id, waktu: posts[0].createdAt } : null };
      if (posts.length) return platform === 'tiktok' ? await pickTikTok(posts) : posts[0];
    } catch (e) {
      if (e.status === 401 || e.status === 429) throw e; // tidak akan berubah dengan pengenal lain
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  return null; // akun belum punya postingan terarsip
}

/* ---------------------------------------------------------------------------
   Cache + sinkronisasi
--------------------------------------------------------------------------- */
const ST = (globalThis.__vyrezta_kimmy_social ||= {
  at: 0, // kapan terakhir mengambil data dari JKT48 Connect
  posts: {}, // { x, tiktok } -> postingan terakhir yang BERHASIL didapat
  errors: {}, // { platform: pesan }
  debug: {}, // { platform: ringkasan hasil ambil terakhir } -> tampil di meta.debug untuk diagnosis
  blockedUntil: 0,
  error: null,
  inflight: null,
});

async function refresh(env) {
  const api = makeClient(env);
  const cfgs = platformsFor(env);
  const now = Date.now();
  ST.errors = {};
  ST.debug = {};
  ST.error = null;

  if (!api.hasKey) {
    ST.error = 'JKT48CONNECT_API_KEY belum diatur di server.';
    ST.at = now;
    return;
  }

  // Paralel (2 request ringan). Satu platform gagal tidak mengganggu dua lainnya.
  const names = Object.keys(cfgs);
  const results = await Promise.allSettled(names.map((n) => latestFor(api, n, cfgs[n])));
  let fatal = null;

  results.forEach((r, i) => {
    const name = names[i];
    if (r.status === 'fulfilled') {
      if (r.value) ST.posts[name] = r.value; // null = tidak ada postingan; data lama tetap dipakai
    } else {
      const e = r.reason;
      ST.errors[name] = e && e.message ? e.message : 'Gagal';
      if (e && (e.status === 401 || e.status === 429)) fatal = fatal || e;
    }
  });

  ST.at = now;
  if (fatal) {
    ST.error = fatal.message;
    if (fatal.status === 429) {
      const t = fatal.resetsAt ? Date.parse(fatal.resetsAt) : NaN;
      ST.blockedUntil = Number.isFinite(t) ? t : now + HOUR;
    } else {
      ST.blockedUntil = now + 30 * 60e3;
    }
  } else {
    ST.blockedUntil = 0;
  }
  ST.quotaRemaining = api.state.remaining;
}

/* ---------------------------------------------------------------------------
   Handler utama (dipanggil adaptor Vercel & Vite)
--------------------------------------------------------------------------- */
export async function handleSosmed(env = process.env) {
  const ttlMs = Math.max(5, Number(env.SOSMED_CACHE_MIN) || SOCIAL_CFG.cacheMin) * 60e3;
  const now = Date.now();
  const fresh = ST.at && now - ST.at < ttlMs;

  if (!fresh && now >= ST.blockedUntil) {
    if (!ST.inflight) ST.inflight = refresh(env).catch((e) => { ST.error = e && e.message ? e.message : String(e); ST.at = Date.now(); }).finally(() => { ST.inflight = null; });
    await ST.inflight;
  }

  const have = Object.keys(ST.posts).length > 0;
  // CDN menyimpan respons sebanyak cache server; saat belum ada data sama sekali, cek lagi lebih cepat.
  const sMax = have ? Math.round(Math.min(ttlMs, HOUR) / 1000) : 60;
  return {
    status: 200,
    headers: { 'Cache-Control': `public, s-maxage=${sMax}, stale-while-revalidate=${sMax * 2}` },
    body: {
      ok: true,
      posts: ST.posts,
      meta: {
        syncedAt: ST.at || null,
        error: ST.error || null,
        errors: ST.errors,
        debug: ST.debug,
        quotaRemaining: ST.quotaRemaining ?? null,
        now: Date.now(),
      },
    },
  };
}