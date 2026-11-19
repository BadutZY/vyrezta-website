/* ============================================================================
   Jadwal Kimmy — sisi SERVER

   Tugas file ini:
   1. Memanggil JKT48 Connect API (https://api.jkt48connect.app) dengan API key dari ENV (tidak
      pernah dikirim ke browser).
   2. Mengambil daftar show theater + event, lalu memeriksa lineup tiap show lewat
      GET /api/theater/:id dan GET /api/jkt48event/:id. HANYA yang memuat Kimmy yang disimpan
      sebagai jadwal; sisanya hanya dicatat "sudah dicek" agar tidak diminta ulang (hemat kuota).
   3. Menyimpan hasilnya PERMANEN (Supabase). Tanpa Supabase, disimpan di memori server
      (hilang saat server restart) — browser tetap menyimpan salinan di localStorage.

   Dipakai oleh:
   - api/jadwal.js        (Vercel Serverless Function, produksi)
   - vite.config.js       (middleware dev, `npm run dev`)

   ENV yang dibaca:
     JKT48CONNECT_API_KEY        wajib   (jkc_ + 40 hex). Boleh lebih dari satu, dipisah koma —
                                         bila kuota satu key habis, otomatis pindah ke key berikutnya
                                         (lihat server/apiKeys.js; juga bisa JKT48CONNECT_API_KEY_2, _3, ...)
     SUPABASE_URL                opsional (https://xxxx.supabase.co)
     SUPABASE_SERVICE_ROLE_KEY   opsional (service_role / secret key — JANGAN dipakai di browser)
     SYNC_INTERVAL_MIN           opsional, default 60 (jeda minimal antar-sinkronisasi)
============================================================================ */
import { KIMMY, isKimmy } from '../shared/kimmy.js';
import { dayKeyOf } from '../shared/time.js';
import { createKeyPool } from './apiKeys.js';

const BASE = 'https://api.jkt48connect.app';
const HOUR = 3600e3;

/** Pengaturan sinkronisasi. Ubah di sini bila perlu menyesuaikan kuota API key. */
export const CFG = {
  syncIntervalMin: 60, // jeda minimal antar-sinkronisasi (menit) — bisa ditimpa ENV SYNC_INTERVAL_MIN
  resumeGapMs: 20e3, // jeda sebelum melanjutkan sinkronisasi yang belum selesai (backfill awal)
  listPerPage: 50,
  listMaxPages: 4,
  eventListEveryMs: 24 * HOUR, // /api/event (cadangan "recent") cukup sehari sekali
  freezeAfterMs: 12 * HOUR, // show yang sudah lewat > 12 jam dibekukan, tidak dicek ulang
  soonMs: 4 * 24 * HOUR, // show yang mulai dalam 4 hari = "dekat" -> lineup sering berubah/diumumkan
  soonEveryMs: 2 * HOUR, // cek ulang show "dekat" tiap 2 jam
  farEveryMs: 12 * HOUR, // cek ulang show yang masih jauh tiap 12 jam
  concurrency: 4,
  maxChecksPerRun: 45, // maksimal request detail per sinkronisasi
  budgetMs: 22e3, // batas waktu satu sinkronisasi (fungsi Vercel diberi maxDuration 30 detik)
  requestTimeoutMs: 12e3,
  quotaReserve: 25, // berhenti memeriksa detail bila sisa kuota API key di bawah angka ini
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const enc = encodeURIComponent;
const str = (v) => (v == null ? '' : String(v).trim());

/* ---------------------------------------------------------------------------
   Klien JKT48 Connect
--------------------------------------------------------------------------- */
class ApiError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    Object.assign(this, extra);
  }
}

export function makeClient(env) {
  const pool = createKeyPool(env, CFG.quotaReserve);
  const hasKey = pool.hasKey;
  const state = { remaining: null, calls: 0, keys: pool.keys.length };

  // Satu request ke satu key (dengan retry singkat untuk error jaringan / 5xx).
  async function request(key, url) {
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        state.calls++;
        res = await fetch(url, {
          headers: { 'X-API-Key': key, Accept: 'application/json' },
          signal: AbortSignal.timeout(CFG.requestTimeoutMs),
        });
      } catch (e) {
        if (attempt < 1) { await sleep(400); continue; }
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
      if (res.status >= 500 && attempt < 1) { await sleep(500); continue; }
      if (res.status === 404) throw new ApiError(404, 'Tidak ditemukan');
      if (!res.ok) throw new ApiError(res.status, `JKT48 Connect HTTP ${res.status}`);
      try {
        return await res.json();
      } catch (e) {
        throw new ApiError(502, 'Respons JKT48 Connect bukan JSON.');
      }
    }
  }

  async function get(path, query = {}) {
    if (!hasKey) throw new ApiError(401, 'JKT48CONNECT_API_KEY belum diatur atau formatnya salah (harus jkc_ + 40 karakter hex).');
    const url = new URL(path, BASE);
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));

    // Coba key satu per satu; kuota habis (429) / ditolak (401) -> istirahatkan key itu, lanjut ke key berikutnya.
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

  return {
    get,
    hasKey,
    state,
    pool,
    quotaLow: () => pool.allLow(),
  };
}

/* ---------------------------------------------------------------------------
   Normalisasi data
--------------------------------------------------------------------------- */
const pick = (data, keys) => {
  if (!data || typeof data !== 'object') return null;
  for (const k of keys) {
    const v = data[k];
    if (Array.isArray(v) && v.length) return v[0];
    if (v && typeof v === 'object' && !Array.isArray(v)) return v;
  }
  return data;
};

const bad = (v) => !v || /undefined|null/i.test(String(v));

function person(m) {
  if (!m || typeof m !== 'object') return null;
  const name = str(m.name || m.nickname);
  const slug = str(m.url_key || m.url || m.slug);
  if (!name || bad(name)) return null;
  return {
    id: m.id != null && !bad(m.id) ? Number(m.id) || str(m.id) : null,
    name,
    img: str(m.img || m.image || m.img_alt) || null,
    slug: bad(slug) ? '' : slug,
  };
}

const people = (list) => (Array.isArray(list) ? list.map(person).filter(Boolean) : []);

/** seitansai / graduation: buang placeholder "undefined"; lengkapi nama/foto dari lineup bila hanya ada slug. */
function specials(list, lineup) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const direct = person(raw);
    if (direct) { out.push(direct); continue; }
    const slug = str(raw.url_key || raw.url);
    const jkt = str(raw.jkt_key);
    const found = lineup.find((m) => (slug && !bad(slug) && m.slug === slug) || (jkt && !bad(jkt) && jkt.startsWith(`${m.slug}-`)));
    if (found) out.push(found);
  }
  return out;
}

function posters(node) {
  const d = node && node.schedule_designs;
  if (!d || typeof d !== 'object') return null;
  const ready = (x) => (x && x.status === 'ready' && x.url ? String(x.url) : null);
  for (const theme of ['jkt48connect', 'photobook', 'avonera48']) {
    const t = d[theme];
    if (!t) continue;
    const banner = ready(t.banner);
    const portrait = ready(t.portrait);
    if (banner || portrait) return { banner, portrait };
  }
  return null;
}

function setlist(node) {
  const s = node && node.setlist;
  if (!s || typeof s !== 'object') return null;
  const songs = (Array.isArray(s.songs) ? s.songs : [])
    .map((x) => (typeof x === 'string' ? x : str(x && (x.title || x.name))))
    .filter(Boolean);
  const title = str(s.title);
  return title || songs.length ? { title, songs } : null;
}

function recordings(node) {
  const r = node && node.recordings;
  if (!Array.isArray(r)) return [];
  return r
    .map((x) => ({ url: str(x && (x.youtube_url || x.url)), title: str(x && x.title) }))
    .filter((x) => /^https?:\/\//.test(x.url));
}

const isoOrNull = (v) => {
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};

function buildItem(job, node, members) {
  const kimmy = members.find(isKimmy);
  const li = job.listItem || {};
  const startAt = isoOrNull(li.start_date) || isoOrNull(li.date) || isoOrNull(node && node.date) || job.startAt;
  const endAt = isoOrNull(li.end_date) || (startAt ? new Date(Date.parse(startAt) + 2 * HOUR).toISOString() : null);
  const isTheater = job.kind === 'theater';
  const rawUrl = str(node && node.url);
  const url = /^https?:\/\//.test(rawUrl) ? rawUrl : isTheater ? `https://jkt48.com/purchase/schedule/show?code=${enc(job.srcId)}` : '';

  return {
    id: job.id,
    kind: job.kind,
    srcId: job.srcId,
    title: str((node && node.title) || li.title) || (isTheater ? 'Theater Show' : 'Event JKT48'),
    team: str((node && node.team) || li.team),
    startAt,
    endAt,
    dayKey: dayKeyOf(startAt),
    place: isTheater ? 'JKT48 Theater' : str(node && (node.place || node.venue)),
    url,
    members,
    kimmy,
    seitansai: specials(node && node.seitansai, members),
    graduation: specials(node && node.graduation, members),
    setlist: isTheater ? setlist(node) : null,
    posters: isTheater ? posters(node) : null,
    recordings: isTheater ? recordings(node) : [],
    updatedAt: new Date().toISOString(),
  };
}

/* ---------------------------------------------------------------------------
   Penyimpanan
   Baris: { id, kind, source_id, start_at, has_kimmy, lineup_count, checked_at, data }
--------------------------------------------------------------------------- */
const MEM = (globalThis.__vyrezta_kimmy_mem ||= { rows: new Map(), meta: new Map() });

function memoryStore() {
  return {
    kind: 'memory',
    async ledger() {
      return [...MEM.rows.values()].map(({ data, ...r }) => r);
    },
    async kimmyItems() {
      return [...MEM.rows.values()].filter((r) => r.has_kimmy && r.data).map((r) => r.data);
    },
    async upsert(rows) {
      for (const r of rows) MEM.rows.set(r.id, { ...(MEM.rows.get(r.id) || {}), ...r });
    },
    async find(id) {
      const r = MEM.rows.get(id);
      return r && r.data ? r.data : null;
    },
    async getMeta(k) {
      return MEM.meta.get(k) ?? null;
    },
    async setMeta(k, v) {
      MEM.meta.set(k, v);
    },
  };
}

function supabaseStore(env) {
  const base = `${str(env.SUPABASE_URL).replace(/\/+$/, '')}/rest/v1`;
  const key = str(env.SUPABASE_SERVICE_ROLE_KEY);
  // Key baru "sb_secret_..." hanya boleh di header apikey; key lama (JWT service_role) dikirim di keduanya.
  const auth = key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
  const json = { ...auth, 'Content-Type': 'application/json' };
  const T = { signal: () => AbortSignal.timeout(CFG.requestTimeoutMs) };

  async function select(table, qs) {
    const out = [];
    const size = 1000;
    for (let from = 0; ; from += size) {
      const res = await fetch(`${base}/${table}?${qs}`, {
        headers: { ...auth, Range: `${from}-${from + size - 1}`, 'Range-Unit': 'items' },
        signal: T.signal(),
      });
      if (!res.ok) throw new Error(`Supabase ${table} HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
      const rows = await res.json();
      out.push(...rows);
      if (rows.length < size) break;
    }
    return out;
  }

  async function post(table, rows) {
    if (!rows.length) return;
    const res = await fetch(`${base}/${table}?on_conflict=${table === 'kimmy_meta' ? 'key' : 'id'}`, {
      method: 'POST',
      headers: { ...json, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rows),
      signal: T.signal(),
    });
    if (!res.ok) throw new Error(`Supabase ${table} HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
  }

  return {
    kind: 'supabase',
    ledger: () => select('kimmy_schedule', 'select=id,kind,source_id,start_at,has_kimmy,lineup_count,checked_at'),
    async kimmyItems() {
      const rows = await select('kimmy_schedule', 'select=data&has_kimmy=eq.true&order=start_at.asc');
      return rows.map((r) => r.data).filter(Boolean);
    },
    async find(id) {
      const rows = await select('kimmy_schedule', `select=data&id=eq.${enc(id)}`);
      return rows[0] && rows[0].data ? rows[0].data : null;
    },
    async upsert(rows) {
      // PostgREST mewajibkan semua objek dalam satu permintaan punya kunci yang sama -> kelompokkan.
      const groups = new Map();
      for (const r of rows) {
        const sig = Object.keys(r).sort().join(',');
        if (!groups.has(sig)) groups.set(sig, []);
        groups.get(sig).push(r);
      }
      for (const g of groups.values()) await post('kimmy_schedule', g);
    },
    async getMeta(k) {
      const rows = await select('kimmy_meta', `select=value&key=eq.${enc(k)}`);
      return rows[0] ? rows[0].value : null;
    },
    setMeta: (k, v) => post('kimmy_meta', [{ key: k, value: v, updated_at: new Date().toISOString() }]),
  };
}

export function makeStore(env) {
  if (str(env.SUPABASE_URL) && str(env.SUPABASE_SERVICE_ROLE_KEY)) return supabaseStore(env);
  return memoryStore();
}

/* ---------------------------------------------------------------------------
   Daftar show / event dari API
--------------------------------------------------------------------------- */
async function listTheater(api, withRecent) {
  const out = new Map();
  for (let page = 1; page <= CFG.listMaxPages; page++) {
    const data = await api.get('/api/theater', { page, perpage: CFG.listPerPage });
    const arr = Array.isArray(data && data.theater) ? data.theater : [];
    for (const s of arr) if (s && s.id) out.set(str(s.id), s);
    const total = Number(data && data.total_count) || 0;
    if (!arr.length) break;
    if (total ? out.size >= total : arr.length < CFG.listPerPage) break;
  }
  if (withRecent) {
    // Cadangan: ringkasan upcoming + recent (jaga-jaga daftar utama tidak memuat show yang baru lewat).
    try {
      const ev = await api.get('/api/event');
      const t = (ev && ev.theater) || {};
      for (const s of [...(t.upcoming || []), ...(t.recent || [])]) if (s && s.id && !out.has(str(s.id))) out.set(str(s.id), s);
    } catch (e) {
      if (e.status === 401 || e.status === 429) throw e;
    }
  }
  return [...out.values()].map((s) => ({
    id: `th-${str(s.id)}`,
    kind: 'theater',
    srcId: str(s.id),
    startAt: isoOrNull(s.start_date) || isoOrNull(s.date),
    listItem: s,
  }));
}

async function listEvents(api) {
  const data = await api.get('/api/jkt48event', { page: 1, perpage: CFG.listPerPage });
  const arr = Array.isArray(data && data.events) ? data.events : [];
  return arr
    .filter((e) => e && e.id)
    .map((e) => ({
      id: `ev-${str(e.id)}`,
      kind: 'event',
      srcId: str(e.id),
      startAt: isoOrNull(e.start_date) || isoOrNull(e.date),
      listItem: e,
    }));
}

/* ---------------------------------------------------------------------------
   Periksa satu show / event -> baris untuk disimpan
--------------------------------------------------------------------------- */
async function checkOne(api, job, prev) {
  const path = job.kind === 'theater' ? `/api/theater/${enc(job.srcId)}` : `/api/jkt48event/${enc(job.srcId)}`;
  const data = await api.get(path);
  const node = job.kind === 'theater'
    ? (Array.isArray(data && data.shows) ? data.shows.find((s) => str(s.id) === job.srcId) || data.shows[0] : pick(data, ['show']))
    : pick(data, ['events', 'event', 'shows', 'show']);

  const rawMembers = node && (node.members || node.member_list || node.lineup || (Array.isArray(node.member) ? node.member : null));
  const members = people(rawMembers);
  const base = {
    id: job.id,
    kind: job.kind,
    source_id: job.srcId,
    start_at: job.startAt,
    lineup_count: members.length,
    checked_at: new Date().toISOString(),
  };

  if (members.some(isKimmy)) {
    return { ...base, has_kimmy: true, data: buildItem(job, node, members) };
  }
  // Lineup kosong sementara (belum diumumkan / API tidak memberi data) JANGAN menghapus jadwal yang sudah tersimpan.
  if (!members.length && prev && prev.has_kimmy) return { ...base, lineup_count: prev.lineup_count, has_kimmy: true };
  return { ...base, has_kimmy: false, data: null };
}

/* ---------------------------------------------------------------------------
   Sinkronisasi
--------------------------------------------------------------------------- */
function planChecks(listed, ledger, now) {
  const need = [];
  for (const it of listed) {
    const row = ledger.get(it.id);
    const start = it.startAt ? Date.parse(it.startAt) : now;
    if (!row) { need.push({ ...it, pri: 0, dist: Math.abs(start - now) }); continue; }
    if (start < now - CFG.freezeAfterMs) continue; // sudah lewat: dibekukan
    const every = start - now < CFG.soonMs ? CFG.soonEveryMs : CFG.farEveryMs;
    if (now - Date.parse(row.checked_at) >= every) need.push({ ...it, pri: 1, dist: Math.abs(start - now) });
  }
  return need.sort((a, b) => a.pri - b.pri || a.dist - b.dist);
}

async function runSync(env, store) {
  const now = Date.now();
  const st = (await store.getMeta('sync')) || {};
  const intervalMs = Math.max(5, Number(env.SYNC_INTERVAL_MIN) || CFG.syncIntervalMin) * 60e3;

  if (st.blockedUntil && now < st.blockedUntil) {
    return { skipped: 'blocked', complete: !!st.complete, syncedAt: st.syncedAt || null, error: st.error || null };
  }
  const due = !st.syncedAt || now - st.syncedAt >= intervalMs || (!st.complete && now - (st.lastRunAt || 0) >= CFG.resumeGapMs);
  if (!due) return { skipped: 'fresh', complete: !!st.complete, syncedAt: st.syncedAt || null };

  const api = makeClient(env);
  if (!api.hasKey) {
    return { skipped: 'nokey', complete: !!st.complete, syncedAt: st.syncedAt || null, error: 'JKT48CONNECT_API_KEY belum diatur di server.' };
  }

  await store.setMeta('sync', { ...st, lastRunAt: now }); // "klaim" agar permintaan paralel tidak ikut sinkron

  let fatal = null;
  let listed = [];
  try {
    const withRecent = !st.eventListAt || now - st.eventListAt >= CFG.eventListEveryMs;
    const [theater, events] = await Promise.all([
      listTheater(api, withRecent),
      listEvents(api).catch((e) => {
        if (e.status === 401 || e.status === 429) throw e;
        return [];
      }),
    ]);
    listed = [...theater, ...events];
    if (withRecent) st.eventListAt = now;
  } catch (e) {
    fatal = e;
  }

  let attempted = 0;
  let remaining = 0;
  let failures = 0;
  const rows = [];

  if (!fatal) {
    const ledger = new Map((await store.ledger()).map((r) => [r.id, r]));
    const need = planChecks(listed, ledger, now);
    const deadline = now + CFG.budgetMs;
    let idx = 0;
    let stop = false;

    const worker = async () => {
      while (!stop) {
        if (Date.now() > deadline || attempted >= CFG.maxChecksPerRun || api.quotaLow()) { stop = true; break; }
        const job = need[idx++];
        if (!job) break;
        attempted++;
        try {
          rows.push(await checkOne(api, job, ledger.get(job.id)));
        } catch (e) {
          if (e.status === 401 || e.status === 429) { fatal = e; stop = true; break; }
          failures++;
          // Catat sebagai "sudah dicoba" supaya tidak diulang terus-menerus; dicoba lagi sesuai jadwal ulang.
          const prev = ledger.get(job.id);
          rows.push({
            id: job.id, kind: job.kind, source_id: job.srcId, start_at: job.startAt,
            lineup_count: prev ? prev.lineup_count : 0,
            has_kimmy: prev ? !!prev.has_kimmy : false,
            checked_at: new Date().toISOString(),
            ...(prev ? {} : { data: null }),
          });
        }
      }
    };
    await Promise.all(Array.from({ length: CFG.concurrency }, worker));
    remaining = Math.max(0, need.length - Math.min(idx, need.length));
    if (api.quotaLow() && !fatal) fatal = new ApiError(0, `Sisa kuota API key tinggal ${api.state.remaining}; pemeriksaan detail dijeda.`, { soft: true });
  }

  // Simpan apa pun yang sudah berhasil dikumpulkan (termasuk bila berhenti di tengah jalan).
  let writeError = null;
  if (rows.length) {
    try { await store.upsert(rows); } catch (e) { writeError = e; }
  }

  const next = { ...st, lastRunAt: Date.now() };
  if (!fatal || fatal.soft) {
    next.syncedAt = Date.now();
    next.complete = remaining === 0 && !writeError;
    next.error = fatal ? fatal.message : writeError ? `Gagal menyimpan: ${writeError.message}` : null;
    next.blockedUntil = 0;
  } else {
    next.complete = false;
    next.error = fatal.message;
    if (fatal.status === 429) {
      const t = fatal.resetsAt ? Date.parse(fatal.resetsAt) : NaN;
      next.blockedUntil = Number.isFinite(t) ? t : Date.now() + HOUR;
    } else {
      next.blockedUntil = Date.now() + 30 * 60e3;
    }
  }
  await store.setMeta('sync', next);

  return {
    ran: true,
    complete: !!next.complete,
    syncedAt: next.syncedAt || st.syncedAt || null,
    checked: attempted,
    failures,
    remaining,
    quotaRemaining: api.state.remaining,
    keys: api.pool.info(),
    error: next.error || null,
  };
}

/* ---------------------------------------------------------------------------
   Handler utama (dipanggil adaptor Vercel & Vite)
--------------------------------------------------------------------------- */
let inflight = null;

export async function handleJadwal(env = process.env) {
  let store = makeStore(env);
  const meta = { storage: store.kind, kimmy: KIMMY.nickname };

  const sync = async () => {
    try { return await runSync(env, store); } catch (e) { return { error: e.message || String(e) }; }
  };
  try {
    if (!inflight) inflight = sync().finally(() => { inflight = null; });
    Object.assign(meta, await inflight);
  } catch (e) {
    meta.error = e.message || String(e);
  }

  // Catat live Kimmy yang sedang berlangsung ke kalender (gagal-lunak, tidak boleh menggagalkan jadwal).
  try {
    const { syncLiveToCalendar } = await import('./live.js');
    const lv = await Promise.race([
      syncLiveToCalendar(env, { ttlMs: Math.max(30, Number(env.LIVE_CALENDAR_CHECK_SEC) || 120) * 1000 }),
      new Promise((resolve) => setTimeout(() => resolve({ timeout: true }), 8000)),
    ]);
    meta.live = lv;
  } catch (e) {
    meta.liveError = e && e.message ? e.message : String(e);
  }

  let items = [];
  try {
    items = await store.kimmyItems();
  } catch (e) {
    // Supabase bermasalah -> jangan gagalkan halaman; pakai memori sebagai cadangan.
    meta.storageError = e.message || String(e);
    store = memoryStore();
    meta.storage = 'memory';
    items = await store.kimmyItems();
  }
  items.sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

  return {
    status: 200,
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    body: { ok: true, items, meta: { ...meta, count: items.length, now: Date.now() } },
  };
}