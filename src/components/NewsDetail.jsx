import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icons';
import { VMark } from './Logo';
import { NewsCard, Thumb, newsHref } from './News';
import { useNewsDetail, useRelated } from '../hooks/news';
import { prefersReducedMotion, usePresence, useScrollLockSoft } from '../hooks/hooks';
import { clip, relativeDay, shortDate } from '../../shared/news.js';
import { longDate } from '../../shared/time.js';

const DETAIL_RE = /^#\/news\/([^/?#]+)/;
const readId = () => {
  if (typeof location === 'undefined') return null;
  const m = location.hash.match(DETAIL_RE);
  try { return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
};

/* ============================================================
   Lightbox gambar (klik gambar di isi berita / galeri)
   ============================================================ */
function Lightbox({ src, onClose }) {
  const [show, closing] = usePresence(!!src, 260);
  const last = useRef(src);
  if (src) last.current = src;
  useScrollLockSoft(show);
  const btn = useRef(null);

  useEffect(() => {
    if (!src) return undefined;
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    btn.current && btn.current.focus({ preventScroll: true });
    return () => removeEventListener('keydown', esc);
  }, [src, onClose]);

  if (!show) return null;
  return createPortal(
    <div className={`nd-lb ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label="Pratinjau gambar" onClick={onClose}>
      <button ref={btn} type="button" className="nd-lb-x" onClick={onClose} aria-label="Tutup pratinjau"><Icon name="close" size={20} stroke={2.5} /></button>
      <img src={last.current} alt="" decoding="async" referrerPolicy="no-referrer" onClick={(e) => e.stopPropagation()} />
    </div>,
    document.body
  );
}

/* ============================================================
   Isi berita (HTML yang SUDAH disanitasi, lihat hooks/sanitize.js)
   ============================================================ */
const Prose = memo(function Prose({ html, onZoom }) {
  const ref = useRef(null);

  // blok visual (gambar, kutipan, tabel, video) muncul halus saat masuk layar
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    const els = [...root.querySelectorAll('img, blockquote, .nd-tablewrap, .nd-embed, hr')];
    if (!els.length) return undefined;
    els.forEach((el) => el.setAttribute('data-rv', ''));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.setAttribute('data-rv', 'in'); io.unobserve(e.target); }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [html]);

  const click = (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.getAttribute('src')) onZoom(t.getAttribute('src'));
  };
  return <div ref={ref} className="nd-prose" onClick={click} dangerouslySetInnerHTML={{ __html: html }} />;
});

function BodySkeleton() {
  return (
    <div className="nd-skel" aria-hidden="true" role="presentation">
      {[96, 100, 88, 100, 72, 0, 100, 94, 100, 61].map((w, i) => (w ? <span key={i} style={{ '--w': `${w}%`, '--i': i }} /> : <br key={i} />))}
    </div>
  );
}

/* ============================================================
   Bagikan
   ============================================================ */
const shareUrl = (id) => (typeof location === 'undefined' ? '' : `${location.origin}${location.pathname}${location.search}#/news/${encodeURIComponent(id)}`);

function ShareCard({ id, title }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const url = shareUrl(id);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(id));
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = shareUrl(id);
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) { /* diblokir */ }
      ta.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  }, [id]);

  const text = encodeURIComponent(`${title}`);
  const u = encodeURIComponent(url);
  return (
    <div className="nd-card nd-share">
      <h2><Icon name="share" size={16} />Bagikan berita</h2>
      <div className="nd-share-row">
        <button type="button" className={`nd-sh ${copied ? 'done' : ''}`} onClick={copy}>
          <Icon name={copied ? 'check' : 'link'} size={16} /><span>{copied ? 'Tautan tersalin' : 'Salin tautan'}</span>
        </button>
        <a className="nd-sh" href={`https://wa.me/?text=${text}%20${u}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={16} /><span>WhatsApp</span></a>
        <a className="nd-sh" href={`https://x.com/intent/post?text=${text}&url=${u}`} target="_blank" rel="noopener noreferrer"><Icon name="x" size={16} /><span>X</span></a>
      </div>
    </div>
  );
}

/* ============================================================
   Sebelumnya / berikutnya
   ============================================================ */
function Neighbor({ it, dir }) {
  if (!it) return <span className="nd-pn-gap" aria-hidden="true" />;
  return (
    <a className={`nd-pn-item ${dir}`} href={newsHref(it)}>
      <span className="nd-pn-dir">
        {dir === 'prev' && <Icon name="left" size={15} stroke={2.6} />}
        {dir === 'prev' ? 'Berita lebih lama' : 'Berita lebih baru'}
        {dir === 'next' && <Icon name="right" size={15} stroke={2.6} />}
      </span>
      <b>{it.title}</b>
      <small>{shortDate(it.date)}</small>
    </a>
  );
}

/* ============================================================
   Artikel
   ============================================================ */
function Article({ id }) {
  const { status, item, body, error, retry } = useNewsDetail(id);
  const { related, newer, older } = useRelated(id, item && item.category);
  const [zoom, setZoom] = useState(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  const [now] = useState(() => Date.now());

  // judul tab (ditunda satu tick agar tidak ditimpa judul rute oleh App)
  const title = item && item.title;
  useEffect(() => {
    if (!title) return undefined;
    const t = setTimeout(() => { document.title = `${clip(title, 70)} - VYRÉZTA`; }, 0);
    return () => clearTimeout(t);
  }, [title]);

  const gallery = useMemo(() => {
    if (!item || !item.images || !item.images.length) return [];
    const inBody = new Set((body && body.images) || []);
    return item.images.filter((g) => !inBody.has(g) && g !== item.thumbnail);
  }, [item, body]);

  /* ----- tidak ditemukan ----- */
  if (status === 'missing' && !item) {
    return (
      <main className="nd">
        <div className="nd-in">
          <div className="nw-empty nd-miss">
            <VMark className="nw-empty-mark" mono />
            <h3>Berita tidak ditemukan</h3>
            <p>Berita ini mungkin sudah dihapus atau tautannya keliru.</p>
            <a className="btn btn-red btn-sm" href="#/news"><span>Kembali ke daftar berita</span><Icon name="arrow" size={15} className="btn-ic" /></a>
          </div>
        </div>
      </main>
    );
  }

  const rel = item ? relativeDay(item.date, now) : '';
  const minutes = (body && body.text ? Math.max(1, Math.round(body.text.split(/\s+/).length / 200)) : 0) || (item && item.minutes) || 0;
  const hasBody = !!(body && body.html);
  const loadingBody = status === 'loading' && !hasBody;

  return (
    <main className="nd">
      <div className="nd-in">
        <nav className="nd-crumb" aria-label="Navigasi berita">
          <a className="nd-back" href="#/news"><Icon name="left" size={16} stroke={2.6} /><span>Semua berita</span></a>
          {item && item.category && <span className="nd-crumb-cat">{item.category}</span>}
        </nav>

        {item ? (
          <header className="nd-head">
            <div className="nd-tags">
              <span className="nd-tag">{item.category || 'Berita'}</span>
              {item.date && <span className="nd-t"><Icon name="calendar" size={14} /><time dateTime={item.date}>{longDate(item.date)}</time>{rel && <em>{rel}</em>}</span>}
              {minutes > 0 && hasBody && <span className="nd-t"><Icon name="clock" size={14} />{minutes} menit baca</span>}
            </div>
            <h1>{item.title}</h1>
          </header>
        ) : (
          <header className="nd-head nd-head-skel" aria-hidden="true"><span className="nd-skel-t a" /><span className="nd-skel-t b" /><span className="nd-skel-t c" /></header>
        )}

        {item && item.thumbnail && (
          <figure className="nd-cover">
            <img className="nd-cover-bg" src={item.thumbnail} alt="" aria-hidden="true" decoding="async" referrerPolicy="no-referrer" />
            <button type="button" className="nd-cover-btn" onClick={() => setZoom(item.thumbnail)} aria-label="Perbesar gambar berita">
              <Thumb src={item.thumbnail} className="nd-cover-img" />
              <span className="nd-cover-zoom"><Icon name="expand" size={16} /></span>
            </button>
          </figure>
        )}

        <div className="nd-grid">
          <div className="nd-main">
            {loadingBody && <BodySkeleton />}

            {hasBody && <Prose html={body.html} onZoom={setZoom} />}

            {status === 'ready' && !hasBody && (
              <div className="nd-note">
                {item && item.excerpt && <p>{item.excerpt}</p>}
                <p>Isi lengkap berita ini belum tersedia di sini. Kamu bisa membacanya di situs resmi JKT48.</p>
              </div>
            )}

            {(status === 'error' || (status === 'missing' && item)) && (
              <div className="nd-err" role="alert">
                <Icon name="alert" size={22} />
                <div>
                  <b>{status === 'missing' ? 'Isi berita tidak ditemukan' : 'Isi berita belum bisa dimuat'}</b>
                  <p>{error || 'Terjadi kesalahan saat menghubungi JKT48 Connect.'}</p>
                </div>
                <div className="nd-err-act">
                  {status !== 'missing' && <button type="button" className="btn btn-red btn-sm" onClick={retry}><span>Coba lagi</span><Icon name="refresh" size={14} className="btn-ic" /></button>}
                  {item && item.url && <a className="btn btn-outline btn-sm" href={item.url} target="_blank" rel="noopener noreferrer"><span>Buka di jkt48.com</span><Icon name="arrowUpRight" size={14} className="btn-ic" /></a>}
                </div>
              </div>
            )}

            {gallery.length > 0 && (
              <section className="nd-gallery" aria-label="Galeri berita">
                <h2>Galeri</h2>
                <div className="nd-gal-grid">
                  {gallery.map((g, k) => (
                    <button type="button" key={g} style={{ '--i': k }} onClick={() => setZoom(g)} aria-label={`Perbesar gambar ${k + 1}`}>
                      <Thumb src={g} />
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="nd-side" aria-label="Info berita">
            {item && <ShareCard id={item.id || id} title={item.title} />}
            {item && item.url && (
              <a className="nd-src" href={item.url} target="_blank" rel="noopener noreferrer">
                <span><small>Sumber resmi</small><b>Baca di jkt48.com</b></span>
                <Icon name="arrowUpRight" size={18} stroke={2.4} />
              </a>
            )}
            {item && (
              <dl className="nd-card nd-facts">
                {item.date && <div><dt>Terbit</dt><dd>{shortDate(item.date)}</dd></div>}
                {item.category && <div><dt>Kategori</dt><dd>{item.category}</dd></div>}
                {minutes > 0 && hasBody && <div><dt>Waktu baca</dt><dd>{minutes} menit</dd></div>}
                {item.author && <div><dt>Penulis</dt><dd>{item.author}</dd></div>}
              </dl>
            )}
          </aside>
        </div>

        {(newer || older) && (
          <nav className="nd-pn" aria-label="Berita sebelumnya dan berikutnya">
            <Neighbor it={older} dir="prev" />
            <Neighbor it={newer} dir="next" />
          </nav>
        )}

        {related.length > 0 && (
          <section className="nd-more" aria-label="Berita lainnya">
            <div className="nd-more-head">
              <h2>Berita <em>lainnya</em></h2>
              <a className="nd-all" href="#/news"><span>Lihat semua</span><Icon name="arrow" size={16} /></a>
            </div>
            <div className="nc-grid nd-rel">
              {related.map((r, i) => <NewsCard key={r.id} it={r} i={i} now={now} />)}
            </div>
          </section>
        )}
      </div>
      <Lightbox src={zoom} onClose={closeZoom} />
    </main>
  );
}

/* ============================================================
   Halaman Detail Berita — id dibaca dari hash: #/news/<id>
   ============================================================ */
export default function NewsDetail() {
  const [id, setId] = useState(readId);
  const first = useRef(true);
  // Saat pengunjung pindah ke halaman lain, hash berubah SEBELUM animasi transisi menutup layar
  // (halaman ini baru dilepas ketika tirai menutup penuh). Bila id ikut dikosongkan, isi berita
  // tiba-tiba berganti menjadi "Berita tidak ditemukan". Jadi id terakhir yang valid dipertahankan:
  // hash yang bukan detail berita diabaikan, dan komponen ini akan dilepas oleh App pada waktunya.
  useEffect(() => {
    const on = () => {
      const next = readId();
      if (next) setId(next);
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  // pindah antar-berita (mis. dari "Berita lainnya") tanpa transisi halaman: kembali ke atas
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [id]);

  if (!id) {
    return (
      <main className="nd"><div className="nd-in"><div className="nw-empty nd-miss">
        <VMark className="nw-empty-mark" mono /><h3>Berita tidak ditemukan</h3>
        <a className="btn btn-red btn-sm" href="#/news"><span>Kembali ke daftar berita</span></a>
      </div></div></main>
    );
  }
  return <Article key={id} id={id} />;
}
