/* ============================================================================
   News — sisi SERVER

   Memanggil JKT48 Connect API (https://api.jkt48connect.app) dengan API key dari ENV (tidak pernah
   dikirim ke browser):
     GET /api/news            daftar berita   (?page=&perpage=)
     GET /api/news/:id        detail berita

   Hasilnya dinormalisasi ke satu bentuk tetap (nama field di API bisa berbeda-beda: label/category,
   thumbnail/image, date/published_at, dst.), lalu di-cache di memori server supaya kuota API key
   hemat. Bila API sedang gagal / kuota habis, cache lama tetap dipakai ("stale").

   Dipakai oleh:
   - api/news.js        (Vercel Serverless Function, produksi)
   - vite.config.js     (middleware dev, `npm run dev`)

   Endpoint situs sendiri:
     GET /api/news?page=1&perpage=12     -> { ok, items: [...], meta: { page, perpage, total, hasMore } }
     GET /api/news?id=123                -> { ok, item: {... , html, images }, meta }
============================================================================ */
import { makeClient } from './jkt48.js';
import { SITE_ORIGIN, absUrl, clip, parseNewsDate, proxyImage, readingMinutes, stripHtml } from '../shared/news.js';

const MIN = 60e3;
export const NEWS_CFG = {
  listTtlMs: 5 * MIN, // daftar berita dianggap segar selama 5 menit
  itemTtlMs: 60 * MIN, // detail berita jarang berubah: 1 jam
  staleMaxMs: 7 * 24 * 60 * MIN, // cache lama masih boleh dipakai sampai 7 hari bila API gagal
  maxPerPage: 30,
  defaultPerPage: 12,
  maxCache: 200,
};

const MEM = (globalThis.__vyrezta_news_cache ||= new Map());
const INFLIGHT = (globalThis.__vyrezta_news_inflight ||= new Map());

const enc = encodeURIComponent;
const str = (v) => (v == null ? '' : String(v).trim());

/* ---------------------------------------------------------------------------
   Normalisasi
--------------------------------------------------------------------------- */
const first = (o, keys) => {
  if (!o || typeof o !== 'object') return undefined;
  for (const k of keys) {
    const v = o[k];
    if (v != null && !(typeof v === 'string' && !v.trim())) return v;
  }
  return undefined;
};

/** Ambil URL dari string / {url|src|image} / [..]. */
function urlOf(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return urlOf(v[0]);
  if (typeof v === 'object') return urlOf(first(v, ['url', 'src', 'image', 'img', 'original', 'large', 'medium']));
  return '';
}

function firstImgIn(html) {
  const m = String(html || '').match(/<img[^>]+(?:src|data-src)=["']([^"']+)["']/i);
  return m ? m[1] : '';
}

function listOf(data, depth = 0) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object' || depth > 2) return [];
  for (const k of ['news', 'data', 'items', 'results', 'articles', 'list', 'rows']) {
    const v = data[k];
    if (Array.isArray(v)) return v;
  }
  for (const k of ['news', 'data', 'result']) {
    const v = data[k];
    if (v && typeof v === 'object') {
      const inner = listOf(v, depth + 1);
      if (inner.length) return inner;
    }
  }
  return [];
}

const looksLikeItem = (o) => o && typeof o === 'object' && !Array.isArray(o) && (first(o, ['title', 'judul', 'headline']) != null);

function nodeOf(data, depth = 0) {
  if (Array.isArray(data)) return looksLikeItem(data[0]) ? data[0] : null;
  if (!data || typeof data !== 'object' || depth > 3) return null;
  if (looksLikeItem(data)) return data;
  for (const k of ['news', 'detail', 'data', 'item', 'article', 'result', 'berita']) {
    const v = data[k];
    if (v == null) continue;
    const n = nodeOf(v, depth + 1);
    if (n) return n;
  }
  return null;
}

const CONTENT_KEYS = ['content', 'html', 'body', 'detail', 'isi', 'content_html', 'description_html', 'text', 'description'];

/** Satu berita (daftar ATAU detail) -> bentuk tetap. `full` = sertakan isi HTML. */
function normalize(raw, { full = false } = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const id = str(first(raw, ['id', 'news_id', 'newsId', 'slug', 'code', 'uid']));
  const title = stripHtml(first(raw, ['title', 'judul', 'headline', 'name']) || '');
  if (!id || !title) return null;

  const html = str(first(raw, CONTENT_KEYS));
  const hasMarkup = /<[a-z][\s\S]*>/i.test(html);
  const plain = hasMarkup ? stripHtml(html) : html.replace(/\s+/g, ' ').trim();
  const exc = str(first(raw, ['excerpt', 'summary', 'description', 'desc', 'snippet', 'intro', 'ringkasan']));
  const excerpt = clip(stripHtml(exc) || plain, 190);

  const thumbRaw = urlOf(first(raw, ['thumbnail', 'thumb', 'image', 'img', 'cover', 'poster', 'banner', 'image_url', 'img_url', 'photo', 'picture', 'media'])) || firstImgIn(html);
  const thumb = proxyImage(thumbRaw);

  const catRaw = first(raw, ['label', 'category', 'category_name', 'type', 'tag', 'kategori', 'section']);
  const category = stripHtml(typeof catRaw === 'object' && catRaw ? first(catRaw, ['name', 'label', 'title']) || '' : catRaw || '').slice(0, 40);

  const date = parseNewsDate(first(raw, ['date', 'published_at', 'publishedAt', 'publish_date', 'created_at', 'createdAt', 'time', 'datetime', 'tanggal', 'updated_at']));
  let link = absUrl(first(raw, ['url', 'link', 'source_url', 'source', 'permalink', 'href']));
  if (!link && /^\d+$/.test(id)) link = `${SITE_ORIGIN}/news/detail/id/${id}?lang=id`;

  const item = {
    id,
    title,
    category: category || '',
    date,
    thumbnail: thumb || '',
    excerpt,
    url: link,
    author: str(first(raw, ['author', 'writer', 'penulis'])) || '',
  };

  if (full) {
    const gallery = first(raw, ['images', 'gallery', 'photos', 'pictures', 'media_list']);
    item.html = html;
    item.images = (Array.isArray(gallery) ? gallery : [])
      .map((g) => proxyImage(urlOf(g)))
      .filter(Boolean)
      .slice(0, 24);
    item.minutes = readingMinutes(plain);
  }
  return item;
}

/* ---------------------------------------------------------------------------
   Cache + permintaan ke API
--------------------------------------------------------------------------- */
function remember(key, value) {
  MEM.set(key, { at: Date.now(), value });
  if (MEM.size > NEWS_CFG.maxCache) {
    const oldest = [...MEM.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) MEM.delete(oldest[0]);
  }
}

/** Ambil dari cache bila masih segar; kalau tidak, panggil `loader`. Gagal -> pakai cache lama (stale). */
async function cached(key, ttl, loader) {
  const hit = MEM.get(key);
  const now = Date.now();
  if (hit && now - hit.at < ttl) return { value: hit.value, cached: true, stale: false, error: null };

  if (!INFLIGHT.has(key)) {
    INFLIGHT.set(key, loader().then((v) => { remember(key, v); return v; }).finally(() => INFLIGHT.delete(key)));
  }
  try {
    return { value: await INFLIGHT.get(key), cached: false, stale: false, error: null };
  } catch (e) {
    if (hit && now - hit.at < NEWS_CFG.staleMaxMs) return { value: hit.value, cached: true, stale: true, error: e };
    throw e;
  }
}

const clampInt = (v, min, max, dflt) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};

const toNumber = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

async function loadList(env, page, perpage) {
  const api = makeClient(env);
  const data = await api.get('/api/news', { page, perpage });
  const items = listOf(data).map((r) => normalize(r)).filter(Boolean);
  const total = toNumber(first(data, ['total_count', 'total', 'count', 'totalItems'])) ?? toNumber(first(data && data.pagination, ['total', 'total_count']));
  return { items, total };
}

async function loadItem(env, id) {
  const api = makeClient(env);
  const data = await api.get(`/api/news/${enc(id)}`);
  const node = nodeOf(data);
  const item = normalize(node, { full: true });
  if (!item) {
    const e = new Error('Berita tidak ditemukan');
    e.status = 404;
    throw e;
  }
  return item;
}

/** Pesan galat yang aman ditampilkan ke pengunjung (tanpa detail internal). */
function publicMessage(e) {
  if (!e) return 'Terjadi kesalahan.';
  if (e.status === 404) return 'Berita tidak ditemukan.';
  if (e.status === 401) return 'Layanan berita belum dikonfigurasi (API key JKT48 Connect).';
  if (e.status === 429) return 'Kuota JKT48 Connect sedang habis. Coba lagi nanti.';
  return 'Tidak bisa menghubungi JKT48 Connect.';
}

const statusFor = (e) => (e && e.status === 404 ? 404 : e && e.status === 401 ? 503 : e && e.status === 429 ? 503 : 502);

/* ---------------------------------------------------------------------------
   Handler utama
--------------------------------------------------------------------------- */
export async function handleNews(env = process.env, query = {}) {
  const id = str(query.id);

  try {
    if (id) {
      if (id.length > 120 || /[\s/\\?#]/.test(id)) return { status: 400, headers: { 'Cache-Control': 'no-store' }, body: { ok: false, message: 'ID berita tidak valid.' } };
      const r = await cached(`item:${id}`, NEWS_CFG.itemTtlMs, () => loadItem(env, id));
      return {
        status: 200,
        headers: { 'Cache-Control': r.stale ? 'no-store' : 'public, s-maxage=600, stale-while-revalidate=3600' },
        body: { ok: true, item: r.value, meta: { cached: r.cached, stale: r.stale, error: r.error ? publicMessage(r.error) : null, now: Date.now() } },
      };
    }

    const page = clampInt(query.page, 1, 500, 1);
    const perpage = clampInt(query.perpage, 1, NEWS_CFG.maxPerPage, NEWS_CFG.defaultPerPage);
    const r = await cached(`list:${page}:${perpage}`, NEWS_CFG.listTtlMs, () => loadList(env, page, perpage));
    const { items, total } = r.value;
    const hasMore = total != null ? page * perpage < total : items.length >= perpage;
    return {
      status: 200,
      headers: { 'Cache-Control': r.stale ? 'no-store' : 'public, s-maxage=120, stale-while-revalidate=600' },
      body: { ok: true, items, meta: { page, perpage, total, hasMore, cached: r.cached, stale: r.stale, error: r.error ? publicMessage(r.error) : null, now: Date.now() } },
    };
  } catch (e) {
    return {
      status: statusFor(e),
      headers: { 'Cache-Control': 'no-store' },
      body: { ok: false, items: [], message: publicMessage(e) },
    };
  }
}
