import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../common/components/Icons';
import { CrossMarquee, Reveal } from '../../../common/components/Common';
import { SubNav, Video } from '../../project/pinnacle/ProjectPinnacle';
import * as D from './data/feedme';
import { navItems } from '../../../common/data/content';
import { ROUTE_PATH, goTo, navigate, usePresence, useScrollLock, useInView } from '../../../common/hooks/hooks';

/* ---------- teks dengan penanda **tebal** dan __aksen__ ---------- */
export function Rich({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__)/g).filter(Boolean);
  return parts.map((p, i) =>
    p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
      : p.startsWith('__') ? <span key={i} className="fm-acc">{p.slice(2, -2)}</span>
      : p
  );
}

/* ---------- biji bunga matahari jatuh pelan (dekoratif, deterministik) ---------- */
const SEEDS = Array.from({ length: 14 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 16 + r(2) * 14, dl: -r(3) * 30, s: 12 + r(4) * 12, sw: (r(5) - 0.5) * 160, rot: 120 + r(6) * 300, tone: r(7) > 0.5 ? 'a' : 'b' };
});
function Seeds() {
  return (
    <div className="fm-fall" aria-hidden="true">
      {SEEDS.map((s, i) => (
        <svg key={i} className={`fm-seed ${s.tone}`} viewBox="0 0 24 24" style={{ '--x': `${s.x}%`, '--d': `${s.d}s`, '--dl': `${s.dl}s`, '--s': `${s.s}px`, '--sway': `${s.sw}px`, '--rot': `${s.rot}deg` }}>
          <path d="M12 2C7 6 5 12 8 18c1.5 3 6.5 3 8 0 3-6 1-12-4-16Z" />
          <path d="M12 6c-1.5 4-1.5 8 0 12" className="v" />
        </svg>
      ))}
    </div>
  );
}

/* ---------- judul section di tengah, mengikuti desain Figma ---------- */
export function Head({ title, desc }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className={`fm-head ${inView ? 'in' : ''}`}>
      <h2><span>{title}</span></h2>
      <span className="fm-orn" aria-hidden="true"><i /><Icon name="star" size={11} /><i /></span>
      {desc && <p>{desc}</p>}
    </div>
  );
}

/* ---------- lightbox sederhana (produk + galeri) ---------- */
export function Lightbox({ items, index, onClose, onIndex }) {
  const closeRef = useRef(null);
  const open = index !== null;
  // simpan isi terakhir agar foto tetap tampil selama animasi tutup
  const last = useRef({ items, index });
  if (open) last.current = { items, index };
  const [shown, closing] = usePresence(open, 320);
  useScrollLock(shown);
  const view = open ? { items, index } : last.current;
  const count = items.length;
  const go = useCallback((d) => { if (index !== null) onIndex((index + d + count) % count); }, [index, count, onIndex]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open, go, onClose]);

  if (!shown) return null;
  const it = view.items[view.index];
  if (!it) return null;
  const idx = view.index;
  const total = view.items.length;
  let sx = 0;
  return (
    <div
      className={`fm-lb ${closing ? 'closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={it.label}
      onClick={onClose}
      onTouchStart={(e) => { sx = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}
    >
      <button ref={closeRef} className="fm-lb-x" onClick={onClose} aria-label="Tutup"><Icon name="close" size={20} /></button>
      {total > 1 && <button className="fm-lb-n prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Sebelumnya"><Icon name="left" size={22} /></button>}
      <figure key={idx} onClick={(e) => e.stopPropagation()}>
        <img src={it.src} alt={it.alt} draggable="false" />
        <figcaption>
          <b>{it.label}</b>
          <span>{String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        </figcaption>
      </figure>
      {total > 1 && <button className="fm-lb-n next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Berikutnya"><Icon name="right" size={22} /></button>}
    </div>
  );
}

/* ================= HERO ================= */
function Hero() {
  const H = D.hero;
  const letters = Array.from(H.title);
  return (
    <section className="fm-hero" id="atas">
      <span className="fm-blob b1" aria-hidden="true" />
      <span className="fm-blob b2" aria-hidden="true" />
      <span className="fm-ring r1" aria-hidden="true" />
      <span className="fm-ring r2" aria-hidden="true" />
      <span className="fm-ring r3" aria-hidden="true" />

      <div className="ab-wrap fm-hero-in">
        <p className="fm-stars" aria-hidden="true">
          <i /><Icon name="star" size={14} /><Icon name="star" size={14} />
        </p>
        <h1 className="fm-title" aria-label={H.title}>
          {letters.map((c, i) => (
            <span key={i} className="fm-ch" aria-hidden="true"><b style={{ '--i': i }}>{c === ' ' ? '\u00A0' : c}</b></span>
          ))}
        </h1>
        <p className="fm-edition ab-in" style={{ '--d': '900ms' }}>{H.edition}</p>
        <p className="fm-lead ab-in" style={{ '--d': '1050ms' }}>{H.desc}</p>
        <div className="fm-cta ab-in" style={{ '--d': '1200ms' }}>
          <button className="btn btn-dark" onClick={() => goTo('koleksi')}><span>Lihat koleksi</span><Icon name="arrow" size={16} className="btn-ic" /></button>
          <button className="btn btn-outline" onClick={() => goTo('galeri')}><span>Buka galeri</span><Icon name="camera" size={14} className="btn-ic" /></button>
        </div>
      </div>

      <svg className="fm-wave" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="w1" d="M0 70 C240 10 420 20 700 62 S1160 130 1440 50 V160 H0Z" />
        <path className="w2" d="M0 100 C260 60 520 70 760 100 S1200 140 1440 90 V160 H0Z" />
      </svg>
      <a className="vy-scroll" href="/merchandise/feed-me" onClick={(e) => { e.preventDefault(); goTo('makna'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
    </section>
  );
}

/* ================= MAKNA ================= */
function Meaning() {
  const M = D.meaning;
  return (
    <section className="fm-sec fm-meaning" id="makna">
      <div className="ab-wrap">
        <Reveal className="fm-card fm-meaning-card">
          <span className="fm-card-glow" aria-hidden="true" />
          <h2>{M.title}</h2>
          {M.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
          <p className="fm-strong">{M.closing}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= KOLEKSI ================= */
function Collection({ onOpen }) {
  const C = D.collection;
  return (
    <section className="fm-sec fm-collection" id="koleksi">
      <div className="ab-wrap">
        <Head title={C.title} desc={C.desc} />
        <ul className="fm-products">
          {C.items.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 90}>
              <button className="fm-product" onClick={() => onOpen(i)} aria-label={`Perbesar foto ${p.name}`}>
                <span className="fm-product-tile">
                  <img src={p.src} alt={`Desain ${p.name}`} loading="lazy" draggable="false" />
                  <em>{p.category}</em>
                  <span className="fm-zoom" aria-hidden="true"><Icon name="expand" size={15} /></span>
                </span>
                <b>{p.name}</b>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================= INFORMASI ================= */
function Info() {
  const I = D.info;
  return (
    <section className="fm-sec fm-info" id="info">
      <div className="ab-wrap">
        <Reveal className="fm-card fm-info-card">
          <h2>{I.title}</h2>
          <ul className="fm-bullets">
            {I.bullets.map((t, i) => <li key={i}><Rich text={t} /></li>)}
          </ul>
          <p className="fm-highlight"><Rich text={I.highlight} /></p>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= GALERI ================= */
function Gallery({ onOpen }) {
  const G = D.gallery;
  return (
    <section className="fm-sec fm-gallery" id="galeri">
      <div className="ab-wrap">
        <Head title={G.title} desc={G.desc} />
        <div className="fm-gal">
          {G.photos.map((p, i) => (
            <Reveal key={p.src} delay={(i % 3) * 90} className={`fm-gal-cell ${i === G.photos.length - 1 && G.photos.length % 3 === 2 ? 'wide' : ''}`}>
              <button className="fm-gal-i" onClick={() => onOpen(i)} aria-label={`Perbesar foto ${i + 1} dari ${G.photos.length}`}>
                <img src={p.src} alt={p.alt} loading="lazy" draggable="false" />
                <span className="fm-gal-no">{String(i + 1).padStart(2, '0')}</span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= VIDEO ================= */
function VideoSection() {
  const V = D.video;
  return (
    <section className="fm-sec fm-video" id="video">
      <div className="ab-wrap">
        <Head title={V.title} desc={V.desc} />
        <Reveal className="fm-card fm-video-card">
          <Video data={V} />
          <div className="fm-video-cap">
            <h3>{V.videoLabel}</h3>
            <p>{V.caption}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= PENUTUP ================= */
function Outro() {
  const O = D.outro;
  const merch = navItems.find((n) => n.id === 'merch').children;
  return (
    <section className="fm-sec fm-outro">
      <div className="ab-wrap">
        <Reveal className="fm-outro-in">
          <span className="fm-line" aria-hidden="true" />
          <h2>{O.title}</h2>
          <p>{O.body}</p>
          <p className="fm-strong">{O.closing}</p>
          <span className="fm-line" aria-hidden="true" />
          <button className="btn btn-dark" onClick={() => navigate('home')}><span>Kembali ke beranda</span><Icon name="arrow" size={16} className="btn-ic" /></button>
        </Reveal>

        <Reveal className="fm-more">
          <p>Merchandise Grovy</p>
          <div className="fm-more-list">
            {merch.map((m, i) =>
              m.soon ? (
                <span key={m.label} className="fm-more-i soon"><b>{m.label}</b><em>Segera</em></span>
              ) : (
                <a key={m.label} className={`fm-more-i ${m.to === 'merch-feedme' ? 'on' : ''}`} href={ROUTE_PATH[m.to]} onClick={(e) => { e.preventDefault(); navigate(m.to); }} style={{ '--i': i }}>
                  <b>{m.label}</b><em>{m.to === 'merch-feedme' ? 'Kamu di sini' : 'Buka'}</em>
                </a>
              )
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function MerchFeedMe() {
  // satu lightbox untuk dua daftar gambar: { list: 'product' | 'gallery', index }
  const [lb, setLb] = useState({ list: null, index: null });

  const products = D.collection.items.map((p) => ({ src: p.src, alt: `Desain ${p.name}`, label: p.name }));
  const photos = D.gallery.photos.map((p, i) => ({ src: p.src, alt: p.alt, label: `Feed Me Gallery ${String(i + 1).padStart(2, '0')}` }));
  const items = lb.list === 'product' ? products : photos;

  const close = useCallback(() => setLb({ list: null, index: null }), []);
  const setIndex = useCallback((index) => setLb((s) => ({ ...s, index })), []);

  return (
    <main className="ab vy fm">
      <Seeds />
      <Hero />
      <SubNav nav={D.nav} />
      <Meaning />
      <CrossMarquee {...D.marquees.first} />
      <Collection onOpen={(i) => setLb({ list: 'product', index: i })} />
      <Info />
      <Gallery onOpen={(i) => setLb({ list: 'gallery', index: i })} />
      <CrossMarquee {...D.marquees.second} />
      <VideoSection />
      <Outro />
      <Lightbox items={items} index={lb.index} onClose={close} onIndex={setIndex} />
    </main>
  );
}
