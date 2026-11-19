import { useCallback, useState } from 'react';
import Icon from '../../../common/components/Icons';
import { CrossMarquee, Reveal } from '../../../common/components/Common';
import { SubNav } from '../../project/pinnacle/ProjectPinnacle';
import { Head, Lightbox, Rich } from '../feed-me/MerchFeedMe';
import * as D from './data/stayalive';
import { navItems } from '../../../common/data/content';
import { ROUTE_PATH, goTo, navigate } from '../../../common/hooks/hooks';

/* ---------- kelopak bunga jatuh pelan (dekoratif, deterministik) ---------- */
const PETALS = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 9.1731 + n * 41.317) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 20 + r(2) * 16, dl: -r(3) * 34, s: 14 + r(4) * 14, sw: (r(5) - 0.5) * 220, rot: 160 + r(6) * 320, tone: i % 3 };
});
function Petals() {
  return (
    <div className="fm-fall sa-fall" aria-hidden="true">
      {PETALS.map((s, i) => (
        <svg key={i} className={`fm-seed sa-petal t${s.tone}`} viewBox="0 0 24 24" style={{ '--x': `${s.x}%`, '--d': `${s.d}s`, '--dl': `${s.dl}s`, '--s': `${s.s}px`, '--sway': `${s.sw}px`, '--rot': `${s.rot}deg` }}>
          <path d="M12 1.5c3.6 3.2 5.2 7.2 4.4 11-.8 3.6-2.8 6.4-4.4 9.5-1.6-3.1-3.6-5.9-4.4-9.5-.8-3.8.8-7.8 4.4-11Z" />
        </svg>
      ))}
    </div>
  );
}

/* sorotan lembut mengikuti kursor pada kartu */
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

/* ================= HERO ================= */
function Hero() {
  const H = D.hero;
  const letters = Array.from(H.title);
  const n = letters.length;
  return (
    <section className="fm-hero sa-hero" id="atas">
      <span className="fm-blob b1" aria-hidden="true" />
      <span className="fm-blob b2" aria-hidden="true" />
      <span className="fm-ring r1" aria-hidden="true" />
      <span className="fm-ring r2" aria-hidden="true" />
      <span className="fm-ring r3" aria-hidden="true" />

      {/* lingkaran napas + garis detak jantung */}
      <div className="sa-orb" aria-hidden="true"><i /><i /><i /></div>
      <svg className="sa-pulse" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M0 70 H470 l22 -8 l20 14 l26 -58 l34 112 l26 -76 l18 16 H1440" />
      </svg>

      <div className="ab-wrap fm-hero-in">
        <p className="fm-stars" aria-hidden="true">
          <i /><Icon name="star" size={14} /><Icon name="star" size={14} />
        </p>
        <h1 className="fm-title sa-title" aria-label={H.title}>
          {letters.map((c, i) => (
            <span key={i} className="fm-ch" aria-hidden="true">
              <b style={{ '--i': i, '--n': n }}>{c === ' ' ? '\u00A0' : c}</b>
            </span>
          ))}
        </h1>
        <p className="fm-edition ab-in" style={{ '--d': '900ms' }}>{H.edition}</p>
        <p className="fm-lead ab-in" style={{ '--d': '1050ms' }}>{H.desc}</p>
        <div className="fm-cta ab-in" style={{ '--d': '1200ms' }}>
          <button className="btn btn-dark" onClick={() => goTo('koleksi')}><span>Lihat koleksi</span><Icon name="arrow" size={16} className="btn-ic" /></button>
          <button className="btn btn-outline" onClick={() => goTo('galeri')}><span>Buka galeri</span><Icon name="camera" size={14} className="btn-ic" /></button>
        </div>
        <p className="sa-breath ab-in" style={{ '--d': '1400ms' }} aria-hidden="true">
          <span className="dot" />
          <span className="lbl in">Tarik napas…</span>
          <span className="lbl out">Hembuskan…</span>
        </p>
      </div>

      <svg className="fm-wave" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="w1" d="M0 70 C240 10 420 20 700 62 S1160 130 1440 50 V160 H0Z" />
        <path className="w2" d="M0 100 C260 60 520 70 760 100 S1200 140 1440 90 V160 H0Z" />
      </svg>
      <a className="vy-scroll" href="/merchandise/stay-alive" onClick={(e) => { e.preventDefault(); goTo('makna'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
    </section>
  );
}

/* ================= MAKNA ================= */
function Meaning() {
  const M = D.meaning;
  return (
    <section className="fm-sec fm-meaning sa-meaning" id="makna">
      <div className="ab-wrap">
        <Head title={M.title} desc={M.desc} />
        <ul className="sa-words">
          {M.words.map((w, i) => (
            <Reveal as="li" key={w.word} delay={(i % 2) * 120} className={w.core ? 'core' : ''}>
              <div className={`sa-word ${w.core ? 'core' : ''}`} onPointerMove={spot}>
                <span className="sa-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{w.word}</h3>
                <i className="sa-bar" aria-hidden="true" />
                <p>{w.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <Reveal className="sa-closing" delay={100}>
          <p>{M.closing}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= KOLEKSI ================= */
function Collection({ onOpen }) {
  const C = D.collection;
  return (
    <section className="fm-sec fm-collection sa-collection" id="koleksi">
      <div className="ab-wrap">
        <Head title={C.title} desc={C.desc} />
        <ul className="fm-products sa-products">
          {C.items.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 100}>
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
          <span className="fm-card-glow" aria-hidden="true" />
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
    <section className="fm-sec fm-gallery sa-gallery" id="galeri">
      <div className="ab-wrap">
        <Head title={G.title} desc={G.desc} />
        <div className="sa-gal">
          {G.photos.map((p, i) => (
            <Reveal key={p.src} delay={(i % 4) * 90} className="sa-gal-cell">
              <button className="fm-gal-i sa-gal-i" onClick={() => onOpen(i)} aria-label={`Perbesar foto ${i + 1} dari ${G.photos.length}`}>
                <img src={p.src} alt={p.alt} loading="lazy" draggable="false" />
                <span className="fm-gal-no">{String(i + 1).padStart(2, '0')}</span>
              </button>
            </Reveal>
          ))}
          <Reveal className="sa-gal-cell sa-quote-cell" delay={270}>
            <div className="sa-quote" aria-hidden="true">
              <Icon name="star" size={16} />
              <b>Stay Alive.</b>
              <small>Still · Breathing · Strong</small>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ================= PENUTUP ================= */
function Outro() {
  const O = D.outro;
  const merch = navItems.find((n) => n.id === 'merch').children;
  return (
    <section className="fm-sec fm-outro sa-outro">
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
                <a key={m.label} className={`fm-more-i ${m.to === 'merch-stayalive' ? 'on' : ''}`} href={ROUTE_PATH[m.to]} onClick={(e) => { e.preventDefault(); navigate(m.to); }} style={{ '--i': i }}>
                  <b>{m.label}</b><em>{m.to === 'merch-stayalive' ? 'Kamu di sini' : 'Buka'}</em>
                </a>
              )
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function StayAlive() {
  // satu lightbox untuk dua daftar gambar: { list: 'product' | 'gallery', index }
  const [lb, setLb] = useState({ list: null, index: null });

  const products = D.collection.items.map((p) => ({ src: p.full || p.src, alt: `Desain ${p.name}`, label: p.name }));
  const photos = D.gallery.photos.map((p) => ({ src: p.src, alt: p.alt, label: p.label }));
  const items = lb.list === 'product' ? products : photos;

  const close = useCallback(() => setLb({ list: null, index: null }), []);
  const setIndex = useCallback((index) => setLb((s) => ({ ...s, index })), []);

  return (
    <main className="ab vy fm sa">
      <Petals />
      <Hero />
      <SubNav nav={D.nav} />
      <Meaning />
      <CrossMarquee {...D.marquees.first} />
      <Collection onOpen={(i) => setLb({ list: 'product', index: i })} />
      <Info />
      <Gallery onOpen={(i) => setLb({ list: 'gallery', index: i })} />
      <CrossMarquee {...D.marquees.second} />
      <Outro />
      <Lightbox items={items} index={lb.index} onClose={close} onIndex={setIndex} />
    </main>
  );
}
