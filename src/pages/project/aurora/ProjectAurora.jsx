import { useEffect, useRef, useState } from 'react';
import Icon from '../../../common/components/Icons';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Photo, Topo } from '../../about/kimmy/AboutKimmy';
import { Outro, SubNav, Video } from '../pinnacle/ProjectPinnacle';
import * as D from './data/aurora';
import { goTo, prefersReducedMotion } from '../../../common/hooks/hooks';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Jalur kilometer: menulis --p (0..1) dan menghitung titik yang sudah "dilewati" saat scroll. */
function useKm(ref, n) {
  const [lit, setLit] = useState(prefersReducedMotion() ? n - 1 : -1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const line = innerHeight * 0.62;
        el.style.setProperty('--p', (reduce ? 1 : clamp((line - r.top) / r.height, 0, 1)).toFixed(4));
        if (reduce) return;
        let c = -1;
        el.querySelectorAll('.au-km-i').forEach((it, i) => {
          if (it.getBoundingClientRect().top + 40 < line) c = i;
        });
        setLit(c);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
    // eslint-disable-next-line
  }, [n]);
  return lit;
}

/* ---------- ilustrasi cover bawaan: aurora dalam warna VYRÉZTA ---------- */
function CoverArt() {
  const stars = [[40, 60, 1.6], [90, 120, 1.2], [150, 40, 1.4], [330, 70, 1.8], [360, 150, 1.2], [60, 200, 1.3], [300, 30, 1.2], [250, 110, 1.1], [120, 90, 1]];
  return (
    <svg className="pp-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="auSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C0807" />
          <stop offset=".6" stopColor="#3b0a09" />
          <stop offset="1" stopColor="#7A0000" />
        </linearGradient>
        <linearGradient id="auRibbonA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8B894" stopOpacity="0" />
          <stop offset=".4" stopColor="#E8B894" stopOpacity=".85" />
          <stop offset=".7" stopColor="#E50914" stopOpacity=".7" />
          <stop offset="1" stopColor="#A80000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="auRibbonB" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#E50914" stopOpacity="0" />
          <stop offset=".5" stopColor="#F9EAD6" stopOpacity=".55" />
          <stop offset="1" stopColor="#C7372F" stopOpacity="0" />
        </linearGradient>
        <filter id="auBlur"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="400" height="500" fill="url(#auSky)" />
      {stars.map(([x, y, r], i) => <circle key={i} className="au-star" cx={x} cy={y} r={r} fill="#F9EAD6" style={{ '--i': i }} />)}
      <g filter="url(#auBlur)">
        <path className="au-rib a" d="M-20 250 C60 120 140 300 220 170 S350 60 430 150 V260 C340 190 270 330 190 260 S60 380 -20 320Z" fill="url(#auRibbonA)" />
        <path className="au-rib b" d="M-20 320 C70 230 150 360 240 250 S360 170 430 230 V300 C350 260 280 390 200 330 S70 430 -20 390Z" fill="url(#auRibbonB)" />
      </g>
      <circle cx="96" cy="300" r="22" fill="#F9EAD6" />
      <circle cx="96" cy="300" r="40" fill="#F9EAD6" opacity=".15" />
      <path d="M-10 430 C70 400 120 410 190 425 S330 410 410 395 V520 H-10Z" fill="#0f0403" />
      <path d="M-10 470 C90 445 170 455 250 468 S350 460 410 448 V520 H-10Z" fill="#000" opacity=".8" />
    </svg>
  );
}

/* ================= HERO ================= */
function Hero() {
  const H = D.hero;
  const [openCover, coverModal] = usePhotoModal([{ src: H.cover, alt: H.coverAlt, label: H.hashtag }]);
  return (
    <section className="ab-hero pp-hero" id="atas">
      <Topo />
      <div className="ab-wrap pp-hero-grid">
        <div className="pp-hero-l">
          <p className="ab-eyebrow ab-in" style={{ '--d': '0ms' }}><VMark className="eyebrow-mark" /><i />{H.eyebrow} · {H.label}</p>
          <p className="pp-tag ab-in" style={{ '--d': '70ms' }}><Icon name="hash" size={14} />{H.hashtag.replace('#', '')}</p>
          <h1 className="pp-title au-title ab-in" style={{ '--d': '120ms' }}>
            {H.lines.map((l, i) => <span key={l} className={i === H.lines.length - 1 ? 'o' : ''}>{l}</span>)}
          </h1>
          <p className="ab-sub ab-in pp-sub" style={{ '--d': '200ms' }}>{H.sub}</p>
          <p className="pp-desc ab-in" style={{ '--d': '280ms' }}>{H.desc}</p>
          <div className="vy-chips ab-in" style={{ '--d': '360ms' }}>
            {H.chips.map((c, i) => <span key={c} style={{ '--i': i }}><i />{c}</span>)}
          </div>
          <div className="pp-cta ab-in" style={{ '--d': '440ms' }}>
            <button className="btn btn-dark" onClick={() => goTo('cerita')}><span>Baca ceritanya</span><Icon name="arrow" size={16} className="btn-ic" /></button>
            <button className="btn btn-outline" onClick={() => goTo('perjalanan')}><span>Mulai di KM 1</span><Icon name="flag" size={14} className="btn-ic" /></button>
          </div>
        </div>

        <div className="pp-hero-r ab-in" style={{ '--d': '200ms' }}>
          <div className="pp-poster">
            <span className="pp-ring r1" aria-hidden="true" />
            <span className="pp-ring r2" aria-hidden="true" />
            <figure className="pp-frame">
              {H.cover ? <><img src={H.cover} alt={H.coverAlt} draggable="false" /><ZoomTrigger onOpen={(e) => openCover(0, e)} label="Perbesar cover" /></> : <CoverArt />}
              <figcaption><VMark className="pp-frame-mark" mono />{H.hashtag}</figcaption>
            </figure>
            <span className="pp-orb o1" aria-hidden="true"><Icon name="star" size={16} /></span>
            <span className="pp-orb o2" aria-hidden="true"><Icon name="flag" size={16} /></span>
          </div>
        </div>
      </div>
      <a className="vy-scroll" href="/project/aurora" onClick={(e) => { e.preventDefault(); goTo('cerita'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
      {coverModal}
    </section>
  );
}

/* ================= CERITA ================= */
function Story() {
  const S = D.story;
  return (
    <section className="ab-sec au-story" id="cerita">
      <div className="ab-wrap">
        <SectionHead eyebrow={S.eyebrow} title={S.title} accent={S.accent} ghost="CERITA" />
        <div className="au-story-grid">
          <Reveal className="au-story-card">
            {S.paragraphs.map((t) => <p key={t}>{t}</p>)}
            <div className="au-why">
              <span className="au-why-q"><Icon name="star" size={15} />{S.whyQ}</span>
              <p>{S.why}</p>
            </div>
            {S.after.map((t) => <p key={t}>{t}</p>)}
          </Reveal>

          <div className="au-story-side">
            <Reveal className="au-guide" delay={100}>
              <span className="au-guide-ic"><Icon name="pin" size={20} /></span>
              <p><b>{S.guide.lead}</b></p>
              <p>{S.guide.text}</p>
            </Reveal>
            <Reveal className="au-formula" delay={200}>
              <small>Rumus perjalanan</small>
              <span>{S.formula[0]}</span>
              <i aria-hidden="true">=</i>
              <b>{S.formula[1]}</b>
              <VMark className="au-formula-mark" mono />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= PERJALANAN 100 KM ================= */
function Journey() {
  const J = D.journey;
  const ref = useRef(null);
  const lit = useKm(ref, J.stops.length);
  const km = lit >= 0 ? J.stops[lit].km : 0;
  return (
    <section className="ab-sec au-journey" id="perjalanan">
      <div className="ab-wrap">
        <SectionHead eyebrow={J.eyebrow} title={J.title} accent={J.accent} ghost="100 KM" desc={J.desc} />
        <div className="au-odo" aria-live="off">
          <small>Kilometer</small>
          <b>{String(km).padStart(3, '0')}</b>
          <span className="au-odo-bar"><i style={{ width: `${km}%` }} /></span>
          <small>100</small>
        </div>
        <ol className="au-km" ref={ref}>
          <span className="au-km-line" aria-hidden="true"><i /></span>
          {J.stops.map((s, i) => (
            <li key={s.km} className={`au-km-i ${i % 2 ? 'r' : 'l'} ${i <= lit ? 'on' : ''} ${i === J.stops.length - 1 ? 'final' : ''}`}>
              <span className="au-node" aria-hidden="true"><b>{s.km}</b></span>
              <Reveal className="au-card">
                <small>KM {s.km}</small>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="au-show"><Icon name="music" size={13} />{s.show}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ================= DOKUMENTASI ================= */
function Gallery() {
  const G = D.gallery;
  const [open, modal] = usePhotoModal(G.photos.map((p) => ({ src: p.src, alt: p.caption, label: p.caption })));
  return (
    <section className="ab-sec au-docs" id="dokumentasi">
      <div className="ab-wrap">
        <SectionHead eyebrow={G.eyebrow} title={G.title} accent={G.accent} ghost="FOTO" desc={G.desc} />
        <div className="au-gal">
          {G.photos.map((p, i) => (
            <Reveal key={i} as="figure" delay={(i % 4) * 80} className={`au-gal-i ${i < 4 ? 'tall' : ''}`}>
              <Photo src={p.src} alt={p.caption} tone={i} />
              {p.src && <ZoomTrigger onOpen={(e) => open(i, e)} label={`Perbesar ${p.caption}`} />}
              <figcaption><Icon name="camera" size={13} />{p.caption}</figcaption>
            </Reveal>
          ))}
        </div>
      </div>
      {modal}
    </section>
  );
}

/* ================= VIDEO ================= */
function Videos() {
  const V = D.videos;
  return (
    <section className="ab-sec au-videos" id="video">
      <div className="ab-wrap">
        <SectionHead eyebrow={V.eyebrow} title={V.title} accent={V.accent} ghost="VIDEO" desc={V.desc} />
        <div className="au-vgrid">
          {V.items.map((v, i) => (
            <Reveal key={v.videoLabel} delay={i * 120} className="au-vitem">
              <Video data={v} />
              <p><Icon name="play" size={12} />{v.caption}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProjectAurora() {
  return (
    <main className="ab vy pp au">
      <Hero />
      <SubNav nav={D.nav} />
      <Story />
      <CrossMarquee {...D.marquees.first} />
      <Journey />
      <Gallery />
      <Videos />
      <CrossMarquee {...D.marquees.second} />
      <Outro data={D.outro} current="project-aurora" className="au-outro" />
    </main>
  );
}
