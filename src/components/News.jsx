import { memo, useEffect, useMemo, useState } from 'react';
import Icon from './Icons';
import { VMark } from './Logo';
import { Reveal } from './Common';
import { useNewsList } from '../hooks/news';
import { relativeDay, shortDate } from '../../shared/news.js';
import { timeLabel } from '../../shared/time.js';

export const newsHref = (it) => `#/news/${encodeURIComponent(it.id)}`;
const isFresh = (iso, now) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) && now - t < 3 * 86400e3 && now - t > -86400e3;
};

/* ============================================================
   Gambar dengan placeholder (logo) bila kosong / gagal dimuat
   ============================================================ */
function ThumbImg({ src, className }) {
  const [bad, setBad] = useState(false);
  const [ok, setOk] = useState(false);
  if (bad) return <span className={`nw-ph ${className}`} aria-hidden="true"><VMark mono /></span>;
  return (
    <img
      className={`nw-img ${ok ? 'ok' : ''} ${className}`}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      draggable="false"
      ref={(el) => { if (el && el.complete && el.naturalWidth > 0 && !ok) setOk(true); }} // gambar dari cache bisa selesai sebelum onLoad terpasang
      onLoad={() => setOk(true)}
      onError={() => setBad(true)}
    />
  );
}

/** Status dimuat/gagal di-reset otomatis saat `src` berganti (key = src). */
export function Thumb({ src, className = '' }) {
  if (!src) return <span className={`nw-ph ${className}`} aria-hidden="true"><VMark mono /></span>;
  return <ThumbImg key={src} src={src} className={className} />;
}

/* ============================================================
   Kartu berita
   ============================================================ */
export const NewsCard = memo(function NewsCard({ it, i = 0, now }) {
  const rel = relativeDay(it.date, now);
  const fresh = isFresh(it.date, now);
  return (
    <div className="nc-wrap" style={{ '--i': i }}>
      <article className="nc">
        <div className="nc-media">
          <Thumb src={it.thumbnail} />
          <span className="nc-shade" aria-hidden="true" />
          {it.category && <span className="nc-cat">{it.category}</span>}
          {fresh && <span className="nc-new"><i />Baru</span>}
        </div>
        <div className="nc-body">
          <p className="nc-meta">
            <Icon name="calendar" size={14} />
            <time dateTime={it.date || undefined}>{shortDate(it.date) || 'Tanggal tidak tersedia'}</time>
            {rel && <em>{rel}</em>}
          </p>
          <h3>{it.title}</h3>
          {it.excerpt && <p className="nc-ex">{it.excerpt}</p>}
          <span className="nc-more">Baca selengkapnya<i><Icon name="arrow" size={15} /></i></span>
        </div>
        <a className="nc-hit" href={newsHref(it)} aria-label={`Baca berita: ${it.title}`} />
      </article>
    </div>
  );
});

export function SkeletonCards({ n = 6 }) {
  return (
    <div className="nc-grid" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div className="nc-skel" key={i} style={{ '--i': i }}>
          <span className="nc-skel-img" />
          <span className="nc-skel-l w1" /><span className="nc-skel-l w2" /><span className="nc-skel-l w3" />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   Berita utama (hero)
   ============================================================ */
function Featured({ it, now, loading }) {
  if (!it) {
    return (
      <div className={`nf empty ${loading ? 'loading' : ''}`}>
        <VMark className="nf-mark" mono />
        <div className="nf-body">
          <small>{loading ? 'Memuat berita' : 'Belum ada berita'}</small>
          <h2>{loading ? 'Sebentar ya…' : 'Kabar belum tersedia'}</h2>
          <p>{loading ? 'Mengambil berita terbaru dari JKT48 Connect.' : 'Berita resmi JKT48 akan tampil di sini begitu tersedia.'}</p>
        </div>
      </div>
    );
  }
  const rel = relativeDay(it.date, now);
  return (
    <article className="nf">
      <div className="nf-media">
        {it.thumbnail ? <Thumb src={it.thumbnail} /> : <VMark className="nf-mark" mono />}
        <span className="nf-shade" aria-hidden="true" />
      </div>
      <div className="nf-body">
        <div className="nf-top">
          <small><i />Berita terbaru</small>
          {it.category && <span>{it.category}</span>}
        </div>
        <h2>{it.title}</h2>
        {it.excerpt && <p className="nf-ex">{it.excerpt}</p>}
        <div className="nf-foot">
          <span className="nf-date"><Icon name="calendar" size={14} />{shortDate(it.date)}{rel && <em>{rel}</em>}</span>
          <span className="nf-btn">Baca berita<Icon name="arrow" size={16} /></span>
        </div>
      </div>
      <a className="nf-hit" href={newsHref(it)} aria-label={`Baca berita terbaru: ${it.title}`} />
    </article>
  );
}

/* ============================================================
   Status sinkronisasi
   ============================================================ */
function SyncPill({ status, error, stale, syncedAt, count }) {
  const busy = status === 'idle' || status === 'loading';
  let tone = 'ok';
  let text = `Tersinkron${syncedAt ? ` · ${timeLabel(syncedAt)} WIB` : ''}`;
  if (busy) { tone = 'busy'; text = count ? 'Memperbarui berita…' : 'Memuat berita…'; }
  else if (status === 'error') { tone = 'warn'; text = count ? 'Offline · memakai data tersimpan' : 'Tidak dapat memuat berita'; }
  else if (stale || error) { tone = 'warn'; text = 'Sinkronisasi tertunda · memakai data tersimpan'; }
  return (
    <div className={`nw-sync ${tone}`} title={error || ''} role="status" aria-live="polite">
      <i /><span>{text}</span>
    </div>
  );
}

/* ============================================================
   Halaman News
   ============================================================ */
export default function News() {
  const { items, status, error, stale, syncedAt, hasMore, loadingMore, loadMore, reload } = useNewsList();
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const loading = status === 'idle' || status === 'loading';
  const featured = items[0] || null;

  const cats = useMemo(() => {
    const m = new Map();
    for (const it of items) if (it.category) m.set(it.category, (m.get(it.category) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [items]);
  // kategori yang dipilih bisa hilang setelah data disegarkan
  useEffect(() => { if (cat !== 'all' && !cats.some(([c]) => c === cat)) setCat('all'); }, [cats, cat]);

  const query = q.trim().toLowerCase();
  const list = useMemo(() => {
    let l = items;
    if (cat !== 'all') l = l.filter((i) => i.category === cat);
    if (query) l = l.filter((i) => `${i.title} ${i.excerpt || ''} ${i.category || ''}`.toLowerCase().includes(query));
    // berita utama sudah tampil di hero: jangan diulang di grid saat tanpa filter
    else if (cat === 'all' && featured) l = l.filter((i) => i.id !== featured.id);
    return l;
  }, [items, cat, query, featured]);

  const emptyText = query ? `Tidak ada berita yang cocok dengan “${q.trim()}”.` : cat !== 'all' ? `Belum ada berita ${cat}.` : 'Belum ada berita lainnya.';

  return (
    <main className="nw">
      <div className="nw-in">
        <header className="nw-hero">
          <div className="nw-hero-l">
            <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Kabar resmi · JKT48</p>
            <h1 aria-label="Berita JKT48">
              <span className="nw-ln"><b>Berita</b></span>
              <span className="nw-ln"><b><em>JKT48</em></b></span>
            </h1>
            <Reveal className="nw-intro">
              <p className="nw-lead">Pengumuman resmi, info theater, event, dan kabar terbaru seputar JKT48, dikumpulkan di satu tempat.</p>
              <div className="nw-stats">
                <div><b>{items.length}</b><span>Berita</span></div>
                <div><b>{cats.length}</b><span>Kategori</span></div>
              </div>
              <SyncPill status={status} error={error} stale={stale} syncedAt={syncedAt} count={items.length} />
            </Reveal>
          </div>
          <div className="nw-hero-r">
            <Featured it={featured} now={now} loading={loading} />
          </div>
        </header>

        <section className="nw-block" aria-label="Daftar berita">
          <div className="nw-head">
            <div>
              <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Semua kabar</p>
              <h2 className="nw-h2">Berita <em>Terbaru</em></h2>
            </div>
            <div className="nw-tools">
              <label className="nw-search">
                <Icon name="search" size={16} />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari berita" aria-label="Cari berita" autoComplete="off" spellCheck="false" />
                {q && <button type="button" onClick={() => setQ('')} aria-label="Hapus pencarian"><Icon name="close" size={14} /></button>}
              </label>
            </div>
          </div>

          {cats.length > 0 && (
            <div className="nw-tabs" role="tablist" aria-label="Filter kategori">
              <button type="button" role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>Semua<em>{items.length}</em></button>
              {cats.map(([c, n]) => (
                <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}<em>{n}</em></button>
              ))}
            </div>
          )}

          {list.length > 0 ? (
            <div className="nc-grid" key={cat}>
              {list.map((it, i) => <NewsCard key={it.id} it={it} i={i} now={now} />)}
            </div>
          ) : loading && !items.length ? (
            <SkeletonCards />
          ) : status === 'error' && !items.length ? (
            <div className="nw-empty">
              <Icon name="alert" size={40} stroke={1.6} className="nw-empty-ic" />
              <h3>Berita belum bisa dimuat</h3>
              <p>{error || 'Terjadi kesalahan saat menghubungi JKT48 Connect.'}</p>
              <button type="button" className="btn btn-red btn-sm" onClick={reload}><span>Coba lagi</span><Icon name="refresh" size={15} className="btn-ic" /></button>
            </div>
          ) : (
            <div className="nw-empty">
              <VMark className="nw-empty-mark" mono />
              <h3>{emptyText}</h3>
              {(query || cat !== 'all') && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setQ(''); setCat('all'); }}><span>Tampilkan semua</span></button>
              )}
            </div>
          )}

          {hasMore && items.length > 0 && (
            <div className="nw-more">
              <button type="button" className={`btn btn-dark ${loadingMore ? 'busy' : ''}`} onClick={loadMore} disabled={loadingMore}>
                <span>{loadingMore ? 'Memuat…' : 'Muat berita lainnya'}</span>
                <Icon name={loadingMore ? 'refresh' : 'plus'} size={16} className="btn-ic nw-more-ic" />
              </button>
              {query && <small>Pencarian hanya mencakup berita yang sudah dimuat.</small>}
            </div>
          )}
        </section>

        <p className="nw-credit">Sumber berita: JKT48 Connect (diambil dari kanal resmi JKT48). Hak cipta isi berita milik masing-masing pemiliknya.</p>
      </div>
    </main>
  );
}
