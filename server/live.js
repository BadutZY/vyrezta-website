/* ============================================================================
   Streaming (IDN Live + Showroom) — sisi SERVER

   1. Memanggil GET /api/now_live?group=jkt48 (JKT48 Connect) dengan API key dari ENV.
   2. Menormalkan item IDN & Showroom menjadi satu bentuk yang seragam.
   3. Menyaring hanya akun yang diinginkan (default Kimmy, ubah lewat ENV LIVE_MEMBERS).
   4. Mencari URL HLS (.m3u8). Bila item now_live belum memuatnya, ambil dari
      GET /api/watch/:room_url_key (Showroom) atau GET /api/watch/:username/idn (IDN).

   ENV:
     JKT48CONNECT_API_KEY   wajib
     LIVE_MEMBERS           opsional, default Kimmy. "fiony,gracie" atau "*" (semua).
     LIVE_NAME, LIVE_PHOTO, LIVE_IDN_USERNAME, LIVE_SHOWROOM_KEY, LIVE_MEMBER_SLUG   opsional, profil di kartu atas
                            (lihat DEFAULT_PROFILE di shared/live.js).
     PROFILE_CACHE_MIN      opsional, default 30. Jeda minimal antar-ambil statistik profil (followers,
                            following, room level) dari JKT48 Connect (3 request per putaran).
     IDN_PROFILE_CACHE_MIN  opsional, default 15. Jeda minimal antar-scrape halaman profil IDN
                            (https://www.idn.app/<username>) untuk followers dan following. TANPA API key,
                            tidak memakai kuota JKT48 Connect, dan semua pengunjung berbagi satu hasil.
     LIVE_CACHE_SEC         opsional, default 20. Jeda minimal antar-panggilan ke JKT48 Connect
                            (menjaga kuota API key; semua pengunjung berbagi hasil yang sama).
     LIVE_CALENDAR_MEMBERS  opsional. Akun yang dicatat ke KALENDER saat live (default Kimmy, tidak ikut
                            LIVE_MEMBERS). Untuk menguji dengan member lain: LIVE_CALENDAR_MEMBERS=jkt48_daisy
     LIVE_CALENDAR_CHECK_SEC opsional, default 120. Jeda cek live yang dipicu pemuatan kalender (Home/Jadwal).
============================================================================ */
import { makeClient, makeStore } from './jkt48.js';
import { DEFAULT_PROFILE, DEFAULT_TARGETS, PLATFORMS, norm, parseTargets } from '../shared/live.js';
import { dayKeyOf } from '../shared/time.js';

const BASE = 'https://api.jkt48connect.app';
const enc = encodeURIComponent;
const str = (v) => (v == null ? '' : String(v).trim());
const low = (v) => str(v).toLowerCase();

const STATE = (globalThis.__vyrezta_live ||= { raw: null, at: 0, err: null, inflight: null, details: new Map(), connect: null, connectInflight: null, profile: null, profileAt: 0, profileInflight: null, seen: {}, idnScrape: null, idnScrapeInflight: null });

/* ---------------------------------------------------------------------------
   Pembantu bentuk data (bentuk respons tiap platform berbeda & tidak terdokumentasi lengkap,
   jadi semua dibaca dengan toleran)
--------------------------------------------------------------------------- */
const first = (...vals) => {
  for (const v of vals) if (v != null && str(v) !== '' && !/^(undefined|null)$/i.test(str(v))) return v;
  return null;
};
const httpsUrl = (v) => {
  const s = str(v);
  if (!s) return null;
  if (s.startsWith('//')) return `https:${s}`;
  return /^https?:\/\//i.test(s) ? s : null;
};
const toNum = (v) => {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) && str(v) !== '' ? n : null;
};
const toMs = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  if (Number.isFinite(n)) return n < 1e11 ? n * 1000 : n; // detik atau milidetik
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

/** Array item dari bentuk respons apa pun: [], {lives:[]}, {data:[]}, {now_live:[]} ... */
function toList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const k of ['lives', 'data', 'now_live', 'items', 'results', 'result', 'list', 'live']) {
    if (Array.isArray(data[k])) return data[k];
    if (data[k] && typeof data[k] === 'object') { const inner = toList(data[k]); if (inner.length) return inner; }
  }
  for (const v of Object.values(data)) if (Array.isArray(v) && v.some((x) => x && typeof x === 'object')) return v;
  return [];
}

/** Kumpulkan semua URL .m3u8 di mana pun posisinya dalam objek. */
function collectStreams(node, out = [], hint = '', depth = 0) {
  if (depth > 6 || node == null) return out;
  if (typeof node === 'string') {
    const u = httpsUrl(node);
    if (u && /\.m3u8(\?|#|$)/i.test(u)) out.push({ url: u, hint: `${hint} ${u}` });
    return out;
  }
  if (Array.isArray(node)) { for (const x of node) collectStreams(x, out, hint, depth + 1); return out; }
  if (typeof node === 'object') {
    if (/lhls|webrtc|rtmp|flv/i.test(`${node.type || ''}`)) return out;
    const own = ['label', 'quality', 'type', 'name', 'resolution', 'height'].map((k) => (node[k] != null && typeof node[k] !== 'object' ? `${k}:${node[k]}` : '')).join(' ');
    for (const [k, v] of Object.entries(node)) collectStreams(v, out, `${hint} ${k} ${own}`, depth + 1);
  }
  return out;
}

/** Pilih satu URL terbaik: playlist "master" (adaptif) dulu, lalu kualitas tertinggi. */
function bestStream(cands) {
  if (!cands.length) return null;
  const seen = new Set();
  const uniq = cands.filter((c) => (seen.has(c.url) ? false : seen.add(c.url)));
  const score = (c) => {
    const h = low(c.hint);
    let s = 0;
    if (/master|playlist|hls_all|adaptive|auto/.test(h)) s += 1000;
    const q = (h.match(/(\d{3,4})p?/g) || []).map((x) => parseInt(x, 10)).filter((n) => n >= 144 && n <= 4320);
    if (q.length) s += Math.max(...q) / 10;
    if (/original|source|high|best/.test(h)) s += 50;
    return s;
  };
  return uniq.sort((a, b) => score(b) - score(a))[0].url;
}

const platformOf = (raw) => {
  const t = low(first(raw.type, raw.platform, raw.source, raw.kind, raw.provider));
  const id = low(first(raw.data_id, raw.id, raw.live_id));
  if (t.includes('idn') || id.startsWith('idn-')) return 'idn';
  if (t.includes('showroom') || t === 'sr' || id.startsWith('sr-')) return 'showroom';
  if (raw.room_id != null || raw.room_url_key || raw.streaming_url_list) return 'showroom';
  if (raw.user || raw.username) return 'idn';
  return null;
};

function normalize(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const platform = platformOf(raw);
  if (!platform) return null;
  const u = raw.user || raw.streamer || raw.member || raw.room || raw.owner || {};
  const idn = platform === 'idn';

  const username = str(first(raw.username, u.username, u.user_name, idn ? raw.url_key : null, idn ? raw.slug : null)) || null;
  const roomKey = str(first(raw.room_url_key, raw.url_key, u.room_url_key, u.url_key, !idn ? raw.slug : null)) || null;
  const name = str(first(raw.name, raw.member_name, raw.nickname, raw.room_name, u.name, u.nickname, u.display_name, username, roomKey)) || 'Member JKT48';
  const liveSlug = str(first(idn ? raw.slug : null, raw.live_slug)) || null;

  let watchUrl = httpsUrl(first(raw.share_url, raw.watch_url, raw.live_url, raw.web_url));
  if (!watchUrl) {
    if (idn && username) watchUrl = liveSlug && liveSlug !== username ? `https://www.idn.app/${enc(username)}/live/${enc(liveSlug)}` : `https://www.idn.app/${enc(username)}`;
    else if (!idn && roomKey) watchUrl = `https://www.showroom-live.com/r/${enc(roomKey)}`;
  }

  return {
    id: str(first(raw.data_id, raw.live_id, raw.id, raw.room_id, `${platform}-${name}`)),
    platform,
    name,
    username,
    roomKey,
    roomId: first(raw.room_id, u.room_id) != null ? str(first(raw.room_id, u.room_id)) : null,
    title: str(first(raw.title, raw.live_title, raw.room_name_live, raw.description)) || '',
    image: httpsUrl(first(raw.image, raw.image_url, raw.cover, raw.thumbnail, raw.thumb, raw.img, raw.screenshot, raw.live_image)),
    avatar: httpsUrl(first(raw.avatar, raw.image_square, raw.profile_image, u.avatar, u.image, u.image_square, u.img, raw.img_alt)),
    viewers: toNum(first(raw.view_count, raw.viewers, raw.viewer_count, raw.view_num, raw.views, raw.live_viewers)),
    followers: toNum(first(raw.follower_count, raw.followers, raw.follower_num, raw.follower, u.follower_count, u.followers, u.follower_num)),
    following: toNum(first(raw.following_count, raw.following, raw.followings, u.following_count, u.following)),
    roomLevel: toNum(first(raw.room_level, u.room_level)),
    startedAt: toMs(first(raw.started_at, raw.start_at, raw.live_at, raw.start_time, raw.started_time, raw.created_at, raw.start_date)),
    watchUrl,
    stream: bestStream(collectStreams(raw)),
  };
}

/** Cocokkan item dengan daftar akun target. "*" = semua. */
export function matchesTargets(it, targets) {
  if (!targets.length || targets.some((t) => t === '*' || low(t) === 'all' || low(t) === 'semua')) return true;
  const fields = [it.name, it.username, it.roomKey, it.id].map(norm).filter(Boolean);
  return targets.some((t) => {
    const n = norm(t);
    return n.length >= 3 && fields.some((f) => f.includes(n));
  });
}

/* ---------------------------------------------------------------------------
   Panggilan ke JKT48 Connect (dibagi ke semua pengunjung lewat cache singkat)
--------------------------------------------------------------------------- */
async function fetchNowLive(env, ttlMs) {
  const now = Date.now();
  if (STATE.raw && now - STATE.at < ttlMs) return { list: STATE.raw, error: STATE.err, quota: STATE.quota };
  if (!STATE.inflight) {
    STATE.inflight = (async () => {
      const api = makeClient(env);
      let list = [];
      let error = null;
      if (!api.hasKey) {
        error = 'JKT48CONNECT_API_KEY belum diatur di server.';
      } else {
        try {
          list = toList(await api.get('/api/now_live', { group: 'jkt48' }));
        } catch (e) {
          error = e.message || 'Gagal menghubungi JKT48 Connect.';
          if (e.status !== 401 && e.status !== 429) {
            // Cadangan: daftar live IDN saja.
            try { list = toList(await api.get('/api/idn_lives')); error = null; } catch (e2) { /* tetap pakai error utama */ }
          }
        }
      }
      // Gagal sementara: pakai data lama (maks 2 menit) daripada kartu tiba-tiba "offline".
      if (error && STATE.raw && Date.now() - STATE.at < 120e3) list = STATE.raw;
      STATE.raw = list;
      STATE.at = Date.now();
      STATE.err = error;
      STATE.quota = api.state.remaining;
      return { list, error, quota: api.state.remaining };
    })().finally(() => { STATE.inflight = null; });
  }
  return STATE.inflight;
}

async function ensureStream(env, it) {
  if (it.stream) return;
  const key = `${it.platform}:${it.platform === 'idn' ? it.username : it.roomKey}`;
  if (!key.endsWith(':') && !key.endsWith(':null')) {
    const hit = STATE.details.get(key);
    if (hit && Date.now() - hit.at < (hit.url ? 60e3 : 30e3)) { it.stream = hit.url; return; }
    const api = makeClient(env);
    if (!api.hasKey) return;
    const id = it.platform === 'idn' ? it.username : it.roomKey;
    let url = null;
    try {
      const path = it.platform === 'idn' ? `/api/watch/${enc(id)}/idn` : `/api/watch/${enc(id)}`;
      url = bestStream(collectStreams(await api.get(path)));
    } catch (e) { /* biarkan kosong: kartu akan menawarkan tombol buka di platform asli */ }
    STATE.details.set(key, { url, at: Date.now() });
    it.stream = url;
  }
}


/* ---------------------------------------------------------------------------
   Profil member (kartu atas halaman Streaming)
   Dasar: DEFAULT_PROFILE (shared/live.js) + ENV. Foto, followers, dan room level Showroom diambil
   dari API publik Showroom (tanpa API key, dicache 10 menit). Semua langkah gagal-lunak: bila
   gagal, kolom tampil "-" dan halaman tetap jalan. Statistik IDN dibaca dari data live bila ada.
--------------------------------------------------------------------------- */
const PROFILE_TTL = 10 * 60e3;
const SR = 'https://www.showroom-live.com';

async function srJson(path) {
  const res = await fetch(`${SR}${path}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; VyreztaFanbase/1.0)' },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`Showroom HTTP ${res.status}`);
  return res.json();
}

async function loadShowroomProfile(key) {
  if (!key) return null;
  const st = await srJson(`/api/room/status?room_url_key=${enc(key)}`);
  const roomId = first(st.room_id, st.id);
  if (roomId == null) return null;
  let pr = {};
  try { pr = await srJson(`/api/room/profile?room_id=${enc(roomId)}`); } catch (e) { /* status saja sudah cukup */ }
  return {
    roomId: str(roomId),
    followers: toNum(first(pr.follower_num, pr.followers, st.follower_num)),
    roomLevel: toNum(first(pr.room_level, st.room_level)),
    photo: httpsUrl(first(pr.image, pr.image_square, pr.room_image, st.image, st.image_square)),
    name: str(first(pr.main_name, pr.room_name, st.room_name)) || null,
  };
}

/* ---------------------------------------------------------------------------
   Followers dan following IDN lewat SCRAPING halaman profil publik (https://www.idn.app/<username>)

   Alasan: JKT48 Connect tidak punya route untuk angka ini. Caranya sama dengan fungsi get-idn-profile
   di website Fritzy Force: ambil HTML halaman profil lalu baca angkanya. Dibuat lebih tahan banting:
   - Isi halaman dibuka dari escape JSON (payload Next.js App Router menaruh JSON di dalam string),
     jadi satu pencarian mencakup __NEXT_DATA__ (Pages Router) maupun self.__next_f (App Router).
   - Angka dicari TERDEKAT dengan username target, supaya tidak tertukar dengan streamer lain yang
     tampil di halaman yang sama (daftar rekomendasi dsb).
   - Bila tidak ada username di dekatnya, angka hanya dipakai kalau seluruh halaman hanya memuat satu nilai.
   - Cadangan terakhir: teks seperti "23,1K Followers" / "12 Following" (meta og:description dsb).
   Semua gagal-lunak: bila tidak ketemu, angka lama dipertahankan dan kolom tidak ditampilkan di halaman.
--------------------------------------------------------------------------- */
const IDN_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
  Referer: 'https://www.idn.app/',
};
const IDN_RETRY_MS = 3 * 60e3; // setelah gagal, coba lagi paling cepat 3 menit kemudian (tidak membombardir IDN)
const IDN_WINDOW = 1500; // jarak (karakter) di kiri-kanan username untuk mencari angka
const FOLLOWER_KEY = '"(?:total_?)?follower[s]?(?:_?(?:count|num))?"\\s*:\\s*"?(\\d+(?:[.,]\\d+)*\\s?[a-zA-Z]{0,5})"?';
const FOLLOWING_KEY = '"(?:total_?)?following[s]?(?:_?(?:count|num))?"\\s*:\\s*"?(\\d+(?:[.,]\\d+)*\\s?[a-zA-Z]{0,5})"?';

/** "23.1K", "1,2 jt", "12.345", 987 -> angka bulat. null bila bentuknya tidak dikenali. */
export function parseShortCount(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? Math.round(v) : null;
  const t = str(v).toLowerCase().replace(/\s+/g, '');
  const m = t.match(/^(\d+(?:[.,]\d+)*)(k|m|b|rb|ribu|jt|juta)?$/);
  if (!m) return null;
  if (!m[2]) {
    if (/^\d+$/.test(m[1])) return Number(m[1]);
    return /^\d{1,3}([.,]\d{3})+$/.test(m[1]) ? Number(m[1].replace(/[.,]/g, '')) : null;
  }
  const num = parseFloat(m[1].replace(',', '.'));
  if (!Number.isFinite(num)) return null;
  const mult = { k: 1e3, rb: 1e3, ribu: 1e3, m: 1e6, jt: 1e6, juta: 1e6, b: 1e9 }[m[2]];
  return Math.round(num * mult);
}

const sane = (n) => (n != null && n >= 0 && n < 5e8 ? n : null);

/** Cari kecocokan `re` (flag g) di `text` yang posisinya paling dekat dengan `center`. */
function nearestCount(re, text, center) {
  let best = null;
  for (const m of text.matchAll(re)) {
    const n = sane(parseShortCount(m[1]));
    if (n == null) continue;
    const dist = Math.abs(m.index - center);
    if (!best || dist < best.dist) best = { n, dist };
  }
  return best ? best.n : null;
}

/** Baca followers/following dari HTML halaman profil IDN. Murni (tanpa jaringan), jadi bisa diuji offline. */
export function extractIdnStats(html, username) {
  const out = { followers: null, following: null, via: null };
  const src = str(html);
  if (!src) return out;
  // Buka escape JSON: \" -> ", \/ -> /, \u0026 -> &  (payload RSC Next.js)
  const text = src.replace(/\\"/g, '"').replace(/\\\//g, '/').replace(/\\u0026/g, '&');
  const lower = text.toLowerCase();
  const who = low(username);

  // 1) Angka terdekat dengan username target
  if (who) {
    let from = 0;
    for (let i = 0; i < 30; i += 1) {
      const at = lower.indexOf(who, from);
      if (at < 0) break;
      from = at + who.length;
      const lo = Math.max(0, at - IDN_WINDOW);
      const win = text.slice(lo, at + IDN_WINDOW);
      const center = at - lo;
      const fol = nearestCount(new RegExp(FOLLOWER_KEY, 'gi'), win, center);
      const fing = nearestCount(new RegExp(FOLLOWING_KEY, 'gi'), win, center);
      if (fol != null && out.followers == null) out.followers = fol;
      if (fing != null && out.following == null) out.following = fing;
      if (out.followers != null && out.following != null) break;
    }
    if (out.followers != null || out.following != null) out.via = 'json_near_username';
  }

  // 2) Tanpa username di dekatnya: hanya dipakai bila seluruh halaman memuat SATU nilai saja
  const uniq = (re) => {
    const vals = new Set();
    for (const m of text.matchAll(new RegExp(re, 'gi'))) { const n = sane(parseShortCount(m[1])); if (n != null) vals.add(n); }
    return vals.size === 1 ? [...vals][0] : null;
  };
  if (out.followers == null) { const n = uniq(FOLLOWER_KEY); if (n != null) { out.followers = n; out.via ||= 'json_unique'; } }
  if (out.following == null) { const n = uniq(FOLLOWING_KEY); if (n != null) { out.following = n; out.via ||= 'json_unique'; } }

  // 3) Cadangan: teks "23,1K Followers" / "12 Following" (meta og:description, teks halaman)
  const NUM = '(\\d+(?:[.,]\\d+)*\\s?(?:[KkMmBb]|rb|jt|ribu|juta)?)';
  if (out.followers == null) {
    const m = text.match(new RegExp(`${NUM}\\s*(?:Followers?|Pengikut)\\b`, 'i'));
    if (m) { out.followers = sane(parseShortCount(m[1])); if (out.followers != null) out.via ||= 'text'; }
  }
  if (out.following == null) {
    const m = text.match(new RegExp(`${NUM}\\s*(?:Following|Mengikuti)\\b`, 'i'));
    if (m) { out.following = sane(parseShortCount(m[1])); if (out.following != null) out.via ||= 'text'; }
  }
  return out;
}

/** Ambil halaman profil IDN lalu baca angkanya (tanpa cache). Diekspor untuk skrip uji. */
export async function scrapeIdnProfile(username) {
  const res = await fetch(`https://www.idn.app/${enc(username)}`, {
    headers: IDN_HEADERS,
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`IDN HTTP ${res.status}`);
  let html = await res.text();
  if (html.length > 2e6) html = html.slice(0, 2e6);
  return { ...extractIdnStats(html, username), bytes: html.length, status: res.status };
}

/** Versi ber-cache: satu scrape dibagi ke semua pengunjung; angka lama dipertahankan bila putaran gagal. */
async function getIdnStats(env, username) {
  if (!username) return null;
  const ttl = Math.max(2, Number(env.IDN_PROFILE_CACHE_MIN) || 15) * 60e3;
  const cur = STATE.idnScrape;
  const same = cur && cur.username === username;
  if (same && Date.now() - cur.at < (cur.ok ? ttl : IDN_RETRY_MS)) return cur;
  if (!STATE.idnScrapeInflight) {
    STATE.idnScrapeInflight = (async () => {
      const prev = same ? cur : null;
      const keep = { followers: prev ? prev.followers : null, following: prev ? prev.following : null, via: prev ? prev.via : null };
      try {
        const got = await scrapeIdnProfile(username);
        const ok = got.followers != null || got.following != null;
        STATE.idnScrape = {
          username,
          at: Date.now(),
          ok,
          followers: got.followers ?? keep.followers,
          following: got.following ?? keep.following,
          via: ok ? got.via : keep.via,
          error: ok ? null : 'Angka followers/following tidak ditemukan di halaman profil IDN.',
        };
      } catch (e) {
        STATE.idnScrape = { username, at: Date.now(), ok: false, ...keep, error: (e && e.message) || 'Gagal membuka halaman profil IDN.' };
      }
    })().finally(() => { STATE.idnScrapeInflight = null; });
  }
  await STATE.idnScrapeInflight;
  return STATE.idnScrape && STATE.idnScrape.username === username ? STATE.idnScrape : null;
}

/* ---------------------------------------------------------------------------
   Statistik profil dari JKT48 Connect (followers, following, room level)
   Dokumentasi JKT48 Connect tidak punya route khusus untuk angka ini dan tidak mendokumentasikan
   bentuk respons route profil. Jadi dipakai route yang memuat profil member / room, lalu angkanya
   dicari secara toleran (lihat scanStats). Angka hanya diambil bila berada di dalam blok "idn" /
   "showroom" (atau dari route khusus platform), supaya tidak tertukar dengan followers Instagram dsb.
     GET /api/member/:slug          profil lengkap + ringkasan live (slug member)
     GET /api/watch/:room_url_key   status room Showroom
     GET /api/watch/:username/idn   detail IDN Live
     GET /api/idn_user?user_id=     profil upstream IDN (hanya bila user id ditemukan dan angka masih kosong)
   Yang tidak ditemukan dibiarkan null -> kolomnya otomatis tidak ditampilkan di halaman.
--------------------------------------------------------------------------- */
const SKIP_KEYS = /^(comments?|gifts?|fans?|users?list|viewers?|stagelist|rankings?|ranking|leaderboard|recordings?|screenshots?)$/;
const OTHER_PLAT = /instagram|tiktok|twitter|youtube|threads|facebook|^x$/;

/** Angka hitungan: angka asli, atau teks seperti "12345" / "12.345" / "12,345" (pemisah ribuan). */
function countOf(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  const t = str(v);
  if (/^\d+$/.test(t)) return Number(t);
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ''));
  return null;
}

function scanStats(node, force, found = { idn: {}, showroom: {} }, ctx = force, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 7) return found;
  if (Array.isArray(node)) {
    for (const x of node.slice(0, 20)) scanStats(x, force, found, ctx, depth + 1);
    return found;
  }
  for (const [k, v] of Object.entries(node)) {
    const nk = norm(k);
    if (SKIP_KEYS.test(nk)) continue;
    let c = ctx;
    if (OTHER_PLAT.test(nk)) c = 'other';
    else if (!force) {
      if (nk.includes('idn')) c = 'idn';
      else if (nk.includes('showroom') || nk === 'sr') c = 'showroom';
    }
    if (v && typeof v === 'object') { scanStats(v, force, found, c, depth + 1); continue; }
    if (c !== 'idn' && c !== 'showroom') continue;
    const n = countOf(v);
    if (n == null) continue;
    const slot = found[c];
    if (/^(followers?|followercount|follower(s)?num|followerscount|totalfollowers?)$/.test(nk)) slot.followers ??= n;
    else if (/^(following|followings|followingcount|followingnum|followingscount)$/.test(nk)) slot.following ??= n;
    else if (nk === 'roomlevel' && c === 'showroom') slot.roomLevel ??= n;
  }
  return found;
}

/** Cari user id IDN di respons /api/watch/:username/idn (untuk /api/idn_user). */
function findIdnUserId(node, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 5) return null;
  if (Array.isArray(node)) { for (const x of node.slice(0, 10)) { const r = findIdnUserId(x, depth + 1); if (r) return r; } return null; }
  for (const [k, v] of Object.entries(node)) {
    const nk = norm(k);
    if ((nk === 'userid' || nk === 'uuid') && v != null && typeof v !== 'object' && str(v)) return str(v);
  }
  for (const v of Object.values(node)) { const r = findIdnUserId(v, depth + 1); if (r) return r; }
  return null;
}

async function loadConnectProfile(env, base, skipIdn = false) {
  const api = makeClient(env);
  const out = { idn: {}, showroom: {}, sources: {}, errors: {}, at: Date.now() };
  if (!api.hasKey) { out.errors.key = 'JKT48CONNECT_API_KEY belum diatur.'; return out; }

  const take = (plat, got, src) => {
    for (const k of ['followers', 'following', 'roomLevel']) {
      if (out[plat][k] == null && got[plat] && got[plat][k] != null) { out[plat][k] = got[plat][k]; out.sources[`${plat}.${k}`] = src; }
    }
  };

  const jobs = [];
  if (base.memberSlug) jobs.push({ name: 'member', path: `/api/member/${enc(base.memberSlug)}`, force: null });
  if (base.showroomKey) jobs.push({ name: 'watch-showroom', path: `/api/watch/${enc(base.showroomKey)}`, force: 'showroom' });
  if (base.idnUsername && !skipIdn) jobs.push({ name: 'watch-idn', path: `/api/watch/${enc(base.idnUsername)}/idn`, force: 'idn' });

  const results = await Promise.allSettled(jobs.map((j) => api.get(j.path)));
  let idnData = null;
  let fatal = false;
  results.forEach((r, i) => {
    const j = jobs[i];
    if (r.status === 'rejected') {
      out.errors[j.name] = r.reason && r.reason.message ? r.reason.message : 'Gagal';
      if (r.reason && (r.reason.status === 401 || r.reason.status === 429)) fatal = true;
      return;
    }
    if (j.name === 'watch-idn') idnData = r.value;
    const found = scanStats(r.value, j.force);
    // Route khusus platform lebih dipercaya daripada ringkasan di profil member.
    if (j.force) take(j.force, found, j.name);
    else { take('idn', found, j.name); take('showroom', found, j.name); }
  });
  // Urutan dipakai di atas = urutan job; member dulu. Biarkan: yang pertama terisi menang.

  if (!fatal && idnData && (out.idn.followers == null || out.idn.following == null)) {
    const uid = findIdnUserId(idnData);
    if (uid) {
      try { take('idn', scanStats(await api.get('/api/idn_user', { user_id: uid }), 'idn'), 'idn_user'); }
      catch (e) { out.errors['idn_user'] = e.message || 'Gagal'; }
    }
  }
  out.quota = api.state.remaining;
  return out;
}

async function getProfile(env, items) {
  const base = {
    ...DEFAULT_PROFILE,
    ...(str(env.LIVE_NAME) ? { name: str(env.LIVE_NAME) } : {}),
    ...(str(env.LIVE_PHOTO) ? { photo: str(env.LIVE_PHOTO) } : {}),
    ...(str(env.LIVE_IDN_USERNAME) ? { idnUsername: str(env.LIVE_IDN_USERNAME) } : {}),
    ...(str(env.LIVE_SHOWROOM_KEY) ? { showroomKey: str(env.LIVE_SHOWROOM_KEY) } : {}),
    ...(str(env.LIVE_MEMBER_SLUG) ? { memberSlug: str(env.LIVE_MEMBER_SLUG) } : {}),
  };

  // JKT48 Connect: statistik profil, dicache PROFILE_CACHE_MIN menit (default 30), dibagi ke semua pengunjung
  const connectTtl = Math.max(5, Number(env.PROFILE_CACHE_MIN) || 30) * 60e3;
  const connectKey = `${base.memberSlug}|${base.showroomKey}|${base.idnUsername}`;

  // IDN followers/following: scrape halaman profil publik (tanpa API key, cache IDN_PROFILE_CACHE_MIN menit)
  let idnScrape = null;
  try { idnScrape = await getIdnStats(env, base.idnUsername); } catch (e) { idnScrape = null; }
  const skipIdn = !!(idnScrape && idnScrape.followers != null && idnScrape.following != null);

  const cp = STATE.connect;
  const stale = !cp || cp.__key !== connectKey || Date.now() - cp.at > connectTtl;
  const blocked = cp && cp.__key === connectKey && cp.blockedUntil && Date.now() < cp.blockedUntil;
  if (stale && !blocked) {
    if (!STATE.connectInflight) {
      STATE.connectInflight = (async () => {
        let fresh = null;
        try { fresh = await loadConnectProfile(env, base, skipIdn); } catch (e) { fresh = null; }
        const prev = STATE.connect && STATE.connect.__key === connectKey ? STATE.connect : null;
        if (!fresh) { STATE.connect = { ...(prev || { idn: {}, showroom: {}, sources: {}, errors: {} }), __key: connectKey, at: Date.now() }; return; }
        // Angka lama dipertahankan bila putaran ini gagal / kosong (tidak tiba-tiba hilang).
        for (const plat of ['idn', 'showroom']) for (const k of Object.keys(prev ? prev[plat] : {})) if (fresh[plat][k] == null) fresh[plat][k] = prev[plat][k];
        const rateLimited = Object.values(fresh.errors).some((m) => /kuota/i.test(String(m)));
        STATE.connect = { ...fresh, __key: connectKey, blockedUntil: rateLimited ? Date.now() + 60 * 60e3 : 0 };
      })().finally(() => { STATE.connectInflight = null; });
    }
    await STATE.connectInflight;
  }
  const cn = STATE.connect || { idn: {}, showroom: {}, sources: {}, errors: {} };

  // Showroom: cache 10 menit, satu permintaan bersama untuk semua pengunjung
  if (!STATE.profile || Date.now() - STATE.profileAt > PROFILE_TTL || STATE.profile.__key !== base.showroomKey) {
    if (!STATE.profileInflight) {
      STATE.profileInflight = (async () => {
        let sr = null;
        try { sr = await loadShowroomProfile(base.showroomKey); } catch (e) { sr = null; }
        STATE.profile = { __key: base.showroomKey, sr: sr || (STATE.profile && STATE.profile.__key === base.showroomKey ? STATE.profile.sr : null) };
        STATE.profileAt = Date.now();
      })().finally(() => { STATE.profileInflight = null; });
    }
    await STATE.profileInflight;
  }
  const sr = (STATE.profile && STATE.profile.sr) || {};

  // Statistik dari item live (bila API now_live menyertakannya); diingat untuk saat offline
  for (const it of items) {
    const seen = (STATE.seen[it.platform] ||= {});
    for (const k of ['followers', 'following', 'roomLevel', 'avatar', 'image']) if (it[k] != null) seen[k] = it[k];
  }
  const idnSeen = STATE.seen.idn || {};
  const srSeen = STATE.seen.showroom || {};
  const liveIdn = items.find((x) => x.platform === 'idn') || {};
  const liveSr = items.find((x) => x.platform === 'showroom') || {};
  // Prioritas IDN: scrape halaman profil > data live saat ini > JKT48 Connect (profil) > terakhir terlihat
  // Prioritas Showroom: data live saat ini > JKT48 Connect (profil) > API publik Showroom > terakhir terlihat

  return {
    name: base.name,
    fullName: base.fullName,
    group: base.group,
    // Foto kartu atas = foto lokal (public). Tidak memakai foto/thumbnail dari Showroom, IDN, atau siaran live.
    photo: base.photo || null,
    idn: {
      url: base.idnUsername ? `https://www.idn.app/${enc(base.idnUsername)}` : null,
      followers: (idnScrape && idnScrape.followers) ?? liveIdn.followers ?? cn.idn.followers ?? idnSeen.followers ?? null,
      following: (idnScrape && idnScrape.following) ?? liveIdn.following ?? cn.idn.following ?? idnSeen.following ?? null,
    },
    showroom: {
      url: base.showroomKey ? `${SR}/r/${enc(base.showroomKey)}` : null,
      followers: liveSr.followers ?? cn.showroom.followers ?? sr.followers ?? srSeen.followers ?? null,
      roomLevel: liveSr.roomLevel ?? cn.showroom.roomLevel ?? sr.roomLevel ?? srSeen.roomLevel ?? null,
    },
    // Asal tiap angka + kendala, untuk pengecekan (tidak ditampilkan di halaman)
    sources: {
      ...(cn.sources || {}),
      ...(idnScrape && idnScrape.followers != null ? { 'idn.followers': `idn_scrape:${idnScrape.via || '-'}` } : {}),
      ...(idnScrape && idnScrape.following != null ? { 'idn.following': `idn_scrape:${idnScrape.via || '-'}` } : {}),
    },
    errors: { ...(cn.errors || {}), ...(idnScrape && idnScrape.error ? { 'idn-scrape': idnScrape.error } : {}) },
  };
}

/* ---------------------------------------------------------------------------
   Catat live Kimmy ke KALENDER (Home & halaman Jadwal)

   Live yang sedang berlangsung disimpan sebagai item jadwal bertipe kind: 'live' di tabel yang sama
   dengan jadwal theater/event (kimmy_schedule), jadi otomatis ikut /api/jadwal, kalender, dan riwayat.
   - Satu catatan per sesi live (id: lv-<platform>-<tanggal WIB>-<id live>).
   - startAt = waktu mulai dari API bila ada; bila tidak, waktu live pertama kali terlihat (tidak digeser lagi).
   - endAt = terakhir terlihat + LIVE_GRACE_MS. Tidak perlu menulis ulang saat live berakhir: begitu
     tidak terlihat lagi, status otomatis menjadi "Selesai" setelah masa tenggang habis.
   - Dipicu dua jalur: halaman Streaming (/api/live) dan pemuatan kalender (/api/jadwal).
--------------------------------------------------------------------------- */
const LIVE_GRACE_MS = 8 * 60e3; // dianggap masih live selama 8 menit sejak terakhir terlihat
const LIVE_WRITE_EVERY_MS = 150e3; // jeda minimal antar-tulis untuk sesi yang sama (hemat Supabase)
const LIVELOG = (STATE.livelog ||= new Map());

function calendarTargets(env) {
  const own = parseTargets(env.LIVE_CALENDAR_MEMBERS);
  return own.length ? own : DEFAULT_TARGETS;
}

function liveCalendarItem(it, prev, now) {
  const plat = PLATFORMS[it.platform] || { name: 'Live', short: '' };
  const claimed = it.startedAt && it.startedAt <= now + 60e3 ? it.startedAt : null;
  const startMs = Math.min(...[claimed, prev && Date.parse(prev.startAt), now].filter((v) => Number.isFinite(v)));
  const startAt = new Date(startMs).toISOString();
  const liveTitle = str(it.title);
  const platformLabel = it.platform === 'idn' ? 'IDN' : it.platform === 'showroom' ? 'Showroom' : plat.name;
  const peak = Math.max(Number(prev && prev.peakViewers) || 0, Number(it.viewers) || 0) || null;
  return {
    id: '',
    kind: 'live',
    srcId: str(it.id),
    title: `Live Streaming ${platformLabel}`,
    team: '',
    startAt,
    endAt: new Date(now + LIVE_GRACE_MS).toISOString(),
    lastSeenAt: new Date(now).toISOString(),
    dayKey: dayKeyOf(startAt),
    place: plat.name,
    url: it.watchUrl || plat.home || '',
    platform: it.platform,
    platformName: plat.name,
    platformIcon: plat.icon || null,
    liveTitle,
    description: `Kimmy live streaming di ${plat.name}${liveTitle ? ` dengan judul "${liveTitle}"` : ''}.`,
    thumbnail: it.image || null,
    peakViewers: peak,
    members: [],
    kimmy: { id: 244, name: 'Kimmy', img: it.avatar || (prev && prev.kimmy && prev.kimmy.img) || null, slug: 'victoria-kimberly' },
    seitansai: [],
    graduation: [],
    setlist: null,
    posters: null,
    recordings: [],
    updatedAt: new Date(now).toISOString(),
  };
}

/** Simpan sesi live yang sedang terlihat. Mengembalikan jumlah yang ditulis. */
export async function recordLive(env, liveItems) {
  const list = (liveItems || []).filter(Boolean);
  if (!list.length) return { seen: 0, written: 0 };
  const now = Date.now();
  const store = makeStore(env);
  const rows = [];
  for (const it of list) {
    const claimed = it.startedAt && it.startedAt <= now + 60e3 ? it.startedAt : now;
    const tail = norm(it.id).slice(-10) || 'x';
    const id = `lv-${it.platform}-${dayKeyOf(claimed)}-${tail}`;
    const last = LIVELOG.get(id) || 0;
    if (now - last < LIVE_WRITE_EVERY_MS) continue;
    let prev = null;
    try { prev = await store.find(id); } catch (e) { prev = null; }
    const item = liveCalendarItem(it, prev, now);
    item.id = id;
    rows.push({
      id,
      kind: 'live',
      source_id: str(it.id) || id,
      start_at: item.startAt,
      has_kimmy: true,
      lineup_count: 1,
      checked_at: new Date(now).toISOString(),
      data: item,
    });
    LIVELOG.set(id, now);
  }
  if (rows.length) await store.upsert(rows);
  return { seen: list.length, written: rows.length };
}

/** Cek live Kimmy lalu catat ke kalender. Dipanggil dari /api/jadwal (jeda `ttlMs`). */
export async function syncLiveToCalendar(env, { ttlMs = 120e3 } = {}) {
  const { list, error } = await fetchNowLive(env, ttlMs);
  if (error && !list.length) return { error };
  const targets = calendarTargets(env);
  const items = list.map(normalize).filter(Boolean).filter((x) => matchesTargets(x, targets));
  return recordLive(env, items);
}

/* ---------------------------------------------------------------------------
   Handler utama
--------------------------------------------------------------------------- */
export async function handleLive(env = process.env) {
  const ttlMs = Math.max(5, Number(env.LIVE_CACHE_SEC) || 20) * 1000;
  const envTargets = parseTargets(env.LIVE_MEMBERS);
  const targets = envTargets.length ? envTargets : DEFAULT_TARGETS;
  const meta = { now: Date.now(), targets };

  const { list, error, quota } = await fetchNowLive(env, ttlMs);
  meta.error = error;
  meta.quotaRemaining = quota;
  const items = list.map(normalize).filter(Boolean).filter((x) => matchesTargets(x, targets));
  await Promise.all(items.map((x) => ensureStream(env, x)));
  let profile = null;
  try { profile = await getProfile(env, items); } catch (e) { profile = null; }

  // Catat ke kalender (hanya akun kalender, default Kimmy; terpisah dari LIVE_MEMBERS).
  try {
    const calTargets = calendarTargets(env);
    const forCal = list.map(normalize).filter(Boolean).filter((x) => matchesTargets(x, calTargets));
    meta.calendar = await recordLive(env, forCal);
  } catch (e) {
    meta.calendarError = e && e.message ? e.message : String(e);
  }

  return {
    status: 200,
    headers: { 'Cache-Control': `public, s-maxage=${Math.round(ttlMs / 1000)}, stale-while-revalidate=${Math.round(ttlMs / 500)}` },
    body: { ok: !meta.error || items.length > 0, items, meta, profile },
  };
}