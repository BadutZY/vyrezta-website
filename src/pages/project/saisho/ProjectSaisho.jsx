import { useRef } from 'react';
import Icon from '../../../common/components/Icons';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Photo, Topo } from '../../about/kimmy/AboutKimmy';
import { Outro, SubNav, useFlow } from '../pinnacle/ProjectPinnacle';
import * as D from './data/saisho';
import { goTo, useInView } from '../../../common/hooks/hooks';

/* ---------- ilustrasi cover bawaan: botol Ramune (dipakai bila cover belum diisi) ---------- */
function CoverArt() {
  return (
    <svg className="pp-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="srBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9EAD6" />
          <stop offset=".6" stopColor="#E8B894" />
          <stop offset="1" stopColor="#C7372F" />
        </linearGradient>
        <linearGradient id="srGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F7F7F7" stopOpacity=".55" />
          <stop offset=".5" stopColor="#E8B894" stopOpacity=".25" />
          <stop offset="1" stopColor="#F7F7F7" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="srLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E50914" stopOpacity=".85" />
          <stop offset="1" stopColor="#7A0000" stopOpacity=".95" />
        </linearGradient>
        <radialGradient id="srMarble" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#F9EAD6" />
          <stop offset="1" stopColor="#E8B894" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#srBg)" />
      <circle cx="200" cy="260" r="170" fill="#F9EAD6" opacity=".35" />
      <g className="sr-bottle">
        <path d="M178 70 h44 v10 h-44z" fill="#A80000" />
        <path d="M182 80 h36 v70 C218 190 262 205 262 262 V430 a28 28 0 0 1 -28 28 h-68 a28 28 0 0 1 -28 -28 V262 C138 205 182 190 182 150Z" fill="url(#srGlass)" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" />
        <path d="M144 285 H256 V430 a22 22 0 0 1 -22 22 h-68 a22 22 0 0 1 -22 -22Z" fill="url(#srLiquid)" />
        <path d="M144 285 q14 -9 28 0 t28 0 t28 0 t28 0" fill="none" stroke="#F9EAD6" strokeOpacity=".7" strokeWidth="3" />
        <circle cx="200" cy="170" r="14" fill="url(#srMarble)" stroke="#C7372F" strokeOpacity=".4" />
        <path d="M156 255 v150" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
      </g>
      {[[120, 360, 9, 0], [290, 330, 6, 1], [310, 410, 11, 2], [96, 250, 6, 3], [280, 220, 8, 4]].map(([x, y, r, i]) => (
        <circle key={i} className="sr-bub" cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" style={{ '--i': i }} />
      ))}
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
          <h1 className="pp-title ab-in" style={{ '--d': '120ms' }}>
            {H.title.split(' ').map((w, i) => <span key={w} className={i === 2 ? 'o' : ''}>{w}</span>)}
          </h1>
          <p className="ab-sub ab-in pp-sub" style={{ '--d': '200ms' }}>{H.sub}</p>
          <p className="pp-desc ab-in" style={{ '--d': '280ms' }}>{H.desc}</p>
          <div className="vy-chips ab-in" style={{ '--d': '360ms' }}>
            {H.chips.map((c, i) => <span key={c} style={{ '--i': i }}><i />{c}</span>)}
          </div>
          <div className="pp-cta ab-in" style={{ '--d': '440ms' }}>
            <button className="btn btn-dark" onClick={() => goTo('arti')}><span>Mulai membaca</span><Icon name="arrow" size={16} className="btn-ic" /></button>
            <button className="btn btn-outline" onClick={() => goTo('momen')}><span>Momen pertama</span><Icon name="camera" size={14} className="btn-ic" /></button>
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
            <span className="pp-orb o2" aria-hidden="true"><Icon name="smile" size={16} /></span>
          </div>
        </div>
      </div>
      <a className="vy-scroll" href="/project/saisho" onClick={(e) => { e.preventDefault(); goTo('arti'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
      {coverModal}
    </section>
  );
}

/* ================= ARTI ================= */
function Meaning() {
  const M = D.meaning;
  return (
    <section className="ab-sec pp-meaning" id="arti">
      <div className="ab-wrap">
        <SectionHead eyebrow={M.eyebrow} title={M.title} accent={M.accent} ghost="ARTI" />
        <div className="pp-meaning-grid">
          <Reveal className="pp-statement">
            <Icon name="star" size={18} className="pp-statement-ic" />
            <p className="pp-lead">{M.lead} <mark>{M.leadStrong}</mark></p>
            <p className="pp-body">{M.body}</p>
          </Reveal>
          <div className="pp-pillars">
            {M.pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 100} className="pp-pillar">
                <span className="pp-pillar-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="pp-pillar-ic"><Icon name={p.icon} size={22} /></span>
                <div><h4>{p.title}</h4><p>{p.text}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= FILOSOFI ================= */
function Philosophy() {
  const P = D.philosophy;
  const trailRef = useRef(null);
  useFlow(trailRef);
  return (
    <section className="ab-sec pp-philo" id="filosofi">
      <div className="ab-wrap">
        <SectionHead eyebrow={P.eyebrow} title={P.title} accent={P.accent} ghost="FILOSOFI" />
        <div className="pp-philo-grid">
          <aside className="pp-philo-side">
            <Reveal className="pp-quote-card">
              <VMark className="pp-quote-mark" mono />
              <small>Pengingat</small>
              <blockquote>{P.quote}</blockquote>
              <span className="pp-quote-bar"><i /></span>
            </Reveal>
          </aside>
          <ol className="pp-trail" ref={trailRef}>
            <span className="pp-trail-line" aria-hidden="true"><i /></span>
            {P.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80} className="pp-step">
                <span className="pp-step-dot" aria-hidden="true"><b>{i + 1}</b></span>
                <div className="pp-step-card">
                  <small>{s.title}</small>
                  <h3>{s.lead}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ================= MOMEN PERTAMA ================= */
function Moments() {
  const M = D.moments;
  const [ref, inView] = useInView({ threshold: 0.2 });
  const [open, modal] = usePhotoModal(M.photos.map((p) => ({ src: p.src, alt: p.caption, label: p.caption })));
  return (
    <section className="ab-sec sr-moments" id="momen">
      <div className="ab-wrap">
        <SectionHead eyebrow={M.eyebrow} title={M.title} accent={M.accent} ghost="MOMEN" desc={M.desc} />
        <div ref={ref} className={`sr-grid ${inView ? 'in' : ''}`}>
          {M.photos.map((p, i) => (
            <figure key={i} className={`sr-photo s${i}`} style={{ '--i': i }}>
              <div className="sr-shot"><Photo src={p.src} alt={p.caption} tone={i} />{p.src && <ZoomTrigger onOpen={(e) => open(i, e)} label={`Perbesar ${p.caption}`} />}</div>
              <figcaption><Icon name="camera" size={13} />{p.caption}</figcaption>
            </figure>
          ))}
        </div>
        <Reveal className="pp-note sr-note"><Icon name="footprints" size={16} /><p>{M.note}</p></Reveal>
      </div>
      {modal}
    </section>
  );
}

export default function ProjectSaisho() {
  return (
    <main className="ab vy pp sr">
      <Hero />
      <SubNav nav={D.nav} />
      <Meaning />
      <CrossMarquee {...D.marquees.first} />
      <Philosophy />
      <Moments />
      <CrossMarquee {...D.marquees.second} />
      <Outro data={D.outro} current="project-saisho" />
    </main>
  );
}
