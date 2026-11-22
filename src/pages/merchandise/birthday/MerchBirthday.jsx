import { useCallback, useEffect, useState } from 'react';
import Icon from '../../../common/components/Icons';
import { CrossMarquee, Reveal } from '../../../common/components/Common';
import { SubNav } from '../../project/pinnacle/ProjectPinnacle';
import { Head, Lightbox } from '../feed-me/MerchFeedMe';
import * as D from './data/birthday';
import { navItems } from '../../../common/data/content';
import { ROUTE_PATH, goTo, navigate, useCountUp, useInView } from '../../../common/hooks/hooks';

/* kata terakhir tampil emas */
function Split({ text }) {
  const w = text.split(' ');
  const last = w.pop();
  return <>{w.join(' ')}{w.length ? ' ' : ''}<em className="bd-gold">{last}</em></>;
}

const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID');

/* ---------- konfeti emas jatuh pelan (dekoratif, deterministik) ---------- */
const GLITTER = Array.from({ length: 22 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 7.7311 + n * 33.917) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 18 + r(2) * 18, dl: -r(3) * 36, s: 8 + r(4) * 12, sw: (r(5) - 0.5) * 200, rot: 120 + r(6) * 360, star: r(7) > 0.45 };
});
function Glitter() {
  return (
    <div className="fm-fall bd-fall" aria-hidden="true">
      {GLITTER.map((s, i) => (
        <svg key={i} className={`fm-seed bd-glit ${s.star ? 'star' : 'bit'}`} viewBox="0 0 24 24" style={{ '--x': `${s.x}%`, '--d': `${s.d}s`, '--dl': `${s.dl}s`, '--s': `${s.s}px`, '--sway': `${s.sw}px`, '--rot': `${s.rot}deg` }}>
          {s.star ? <path d="M12 1c1 6 5 10 11 11-6 1-10 5-11 11-1-6-5-10-11-11C7 11 11 7 12 1Z" /> : <rect x="6" y="3" width="12" height="18" rx="3" />}
        </svg>
      ))}
    </div>
  );
}

/* ================= HERO ================= */
function Hero({ onOpen }) {
  const H = D.hero;
  const [first, ...rest] = H.title;
  const words = [first, ...rest];
  return (
    <section className="fm-hero bd-hero" id="atas">
      <span className="bd-glow" aria-hidden="true" />
      <span className="fm-ring r1" aria-hidden="true" />
      <span className="fm-ring r2" aria-hidden="true" />
      <span className="fm-ring r3" aria-hidden="true" />

      <div className="ab-wrap fm-hero-in">
        <p className="bd-eyebrow ab-in" style={{ '--d': '100ms' }}><i /><Icon name="star" size={11} />{H.eyebrow}</p>
        <h1 className="bd-title" aria-label={H.title.join(' ')}>
          {words.map((w, i) => (
            <span key={w} className={`bd-w ${i === 0 ? 'lt' : 'gold'}`} aria-hidden="true">
              <b style={{ '--i': i }}>{w}</b>
            </span>
          ))}
        </h1>
        <p className="bd-sub ab-in" style={{ '--d': '800ms' }}>{H.sub}</p>
        <p className={`bd-po ab-in ${D.order.open ? '' : 'closed'}`} style={{ '--d': '950ms' }}>
          <span className="dot" />{D.order.open ? D.order.deadline : D.order.closedLabel}
        </p>

        <ul className="bd-cards" aria-label="Foto Kimmy Birthday T-Shirt">
          {H.photos.map((p, i) => (
            <li key={p.src} style={{ '--i': i }}>
              <button className="bd-card" onClick={() => onOpen(i)} aria-label={`Perbesar foto utama ${i + 1}`}>
                <img src={p.src} alt={p.alt} draggable="false" />
                <span className="bd-shine" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <a className="vy-scroll" href="/merchandise/birthday-t-shirt" onClick={(e) => { e.preventDefault(); goTo('detail'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
    </section>
  );
}

/* ---------- tombol order ---------- */
function OrderButton({ children, className = '' }) {
  const [msg, setMsg] = useState(false);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(false), 3600); return () => clearTimeout(t); }, [msg]);
  const O = D.order;
  if (O.url && O.open) {
    return <a className={`btn btn-dark bd-order ${className}`} href={O.url} target="_blank" rel="noopener noreferrer"><span>{children}</span><Icon name="arrow" size={16} className="btn-ic" /></a>;
  }
  return (
    <span className="bd-order-wrap">
      <button className={`btn btn-dark bd-order ${className}`} onClick={() => setMsg(true)} aria-disabled={!O.open}>
        <span>{O.open ? children : 'Pre-order berakhir'}</span><Icon name="arrow" size={16} className="btn-ic" />
      </button>
      <small className={`bd-toast ${msg ? 'on' : ''}`} role="status">{O.open ? D.details.noLink : D.order.closedLabel}</small>
    </span>
  );
}

/* ---------- harga dengan hitung naik ---------- */
function Price({ label, value }) {
  const [ref, inView] = useInView();
  const v = useCountUp(value, inView, 1500);
  return (
    <div ref={ref} className={`bd-price ${inView ? 'in' : ''}`}>
      <small>{label}</small>
      <b><span aria-hidden="true">{rupiah(v)}</span><span className="sr-only">{rupiah(value)}</span></b>
    </div>
  );
}

/* ================= DETAIL ================= */
function Details() {
  const T = D.details;
  const [size, setSize] = useState(null);
  return (
    <section className="fm-sec bd-details" id="detail">
      <div className="ab-wrap">
        <Reveal className="fm-card bd-card-main">
          <span className="fm-card-glow" aria-hidden="true" />
          <h2 className="bd-h"><Split text={T.title} /></h2>
          <span className="bd-orn" aria-hidden="true" />

          <div className="bd-prices">
            {T.prices.map((p) => <Price key={p.label} {...p} />)}
          </div>

          <div className="bd-sizes">
            <p>{T.sizesTitle}</p>
            <ul>
              {T.sizes.map((s, i) => (
                <li key={s} style={{ '--i': i }}>
                  <button className={size === s ? 'on' : ''} onClick={() => setSize(size === s ? null : s)} aria-pressed={size === s}>{s}</button>
                </li>
              ))}
            </ul>
            <small className={`bd-pick ${size ? 'on' : ''}`} aria-live="polite">
              {size ? <>Ukuran <b>{size}</b> · {['3XL', '4XL'].includes(size) ? T.prices[1].label.replace('Harga ', '') + ' ' + rupiah(T.prices[1].value) : T.prices[0].label.replace('Harga ', '') + ' ' + rupiah(T.prices[0].value)}</> : '\u00A0'}
            </small>
          </div>

          <ul className="bd-feats">
            {T.features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 80} className="bd-feat">
                <span className="ic"><Icon name={f.icon} size={17} /></span>
                <span><b>{f.title}</b><em>{f.text}</em></span>
              </Reveal>
            ))}
          </ul>

          <div className="bd-bonus">
            <b>{T.bonus.title}</b>
            <p>{T.bonus.text}</p>
          </div>

          <div className="bd-cta">
            <OrderButton>{T.cta}</OrderButton>
            <small>{T.note}</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= UKURAN ================= */
function SizeChart({ onOpen }) {
  const S = D.sizeChart;
  return (
    <section className="fm-sec bd-size" id="ukuran">
      <div className="ab-wrap">
        <Head title={<Split text={S.title} />} desc={S.desc} />
        <Reveal className="bd-chart-wrap">
          <button className="bd-chart" onClick={onOpen} aria-label="Perbesar size chart">
            <img src={S.src} alt={S.alt} loading="lazy" draggable="false" />
            <span className="fm-zoom" aria-hidden="true"><Icon name="expand" size={15} /></span>
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= GALERI ================= */
function Gallery({ onOpen }) {
  const G = D.gallery;
  return (
    <section className="fm-sec bd-gallery" id="galeri">
      <div className="ab-wrap">
        <Head title={<Split text={G.title} />} desc={G.desc} />
        <div className="bd-gal">
          {G.photos.map((p, i) => (
            <Reveal key={p.src} delay={(i % 4) * 90} className="bd-gal-cell">
              <button className="fm-gal-i bd-gal-i" onClick={() => onOpen(i)} aria-label={`Perbesar foto ${i + 1} dari ${G.photos.length}`}>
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

/* ================= PENUTUP ================= */
function Outro() {
  const O = D.outro;
  const merch = navItems.find((n) => n.id === 'merch').children;
  return (
    <section className="fm-sec fm-outro bd-outro">
      <div className="ab-wrap">
        <Reveal className="fm-outro-in">
          <span className="fm-line" aria-hidden="true" />
          <h2>{O.title[0]} <span className="gold">{O.title[1]}</span></h2>
          <p>{O.body}</p>
          <p className="fm-strong">{O.closing}</p>
          <span className="fm-line" aria-hidden="true" />
          <OrderButton>{O.cta}</OrderButton>
          <button className="btn btn-outline" onClick={() => navigate('home')}><span>Kembali ke beranda</span><Icon name="arrow" size={16} className="btn-ic" /></button>
        </Reveal>

        <Reveal className="fm-more">
          <p>Merchandise Grovy</p>
          <div className="fm-more-list">
            {merch.map((m, i) =>
              m.soon ? (
                <span key={m.label} className="fm-more-i soon"><b>{m.label}</b><em>Segera</em></span>
              ) : (
                <a key={m.label} className={`fm-more-i ${m.to === 'merch-birthday' ? 'on' : ''}`} href={ROUTE_PATH[m.to]} onClick={(e) => { e.preventDefault(); navigate(m.to); }} style={{ '--i': i }}>
                  <b>{m.label}</b><em>{m.to === 'merch-birthday' ? 'Kamu di sini' : 'Buka'}</em>
                </a>
              )
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function MerchBirthday() {
  // satu lightbox untuk beberapa daftar gambar: { list: 'hero' | 'chart' | 'gallery', index }
  const [lb, setLb] = useState({ list: null, index: null });

  const lists = {
    hero: D.hero.photos.map((p, i) => ({ src: p.src, alt: p.alt, label: `Kimmy Birthday T-Shirt · Foto ${i + 1}` })),
    chart: [{ src: D.sizeChart.src, alt: D.sizeChart.alt, label: 'Size Chart · Regular T-Shirt' }],
    gallery: D.gallery.photos.map((p) => ({ src: p.src, alt: p.alt, label: p.label })),
  };
  const items = lists[lb.list] || lists.gallery;

  const close = useCallback(() => setLb({ list: null, index: null }), []);
  const setIndex = useCallback((index) => setLb((s) => ({ ...s, index })), []);

  return (
    <main className="ab vy fm bd">
      <Glitter />
      <Hero onOpen={(i) => setLb({ list: 'hero', index: i })} />
      <SubNav nav={D.nav} />
      <Details />
      <CrossMarquee {...D.marquees.first} />
      <SizeChart onOpen={() => setLb({ list: 'chart', index: 0 })} />
      <Gallery onOpen={(i) => setLb({ list: 'gallery', index: i })} />
      <CrossMarquee {...D.marquees.second} />
      <Outro />
      <Lightbox items={items} index={lb.index} onClose={close} onIndex={setIndex} />
    </main>
  );
}
