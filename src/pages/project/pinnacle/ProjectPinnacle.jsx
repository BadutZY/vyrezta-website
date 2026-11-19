import { useEffect, useRef } from 'react';
import Icon from '../../../common/components/Icons';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Topo } from '../../about/kimmy/AboutKimmy';
import { navItems } from '../../../common/data/content';
import * as D from './data/pinnacle';
import { ROUTE_PATH, goTo, navigate, prefersReducedMotion, useInView, useScrollSpy } from '../../../common/hooks/hooks';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Progres 0..1 sebuah elemen saat melewati layar, ditulis ke CSS var --p (tanpa render ulang). */
export function useFlow(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = reduce ? 1 : clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1);
        el.style.setProperty('--p', p.toFixed(4));
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
    // eslint-disable-next-line
  }, []);
}

/* ---------- ilustrasi cover bawaan (dipakai bila cover belum diisi) ---------- */
function CoverArt() {
  return (
    <svg className="pp-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ppSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9EAD6" />
          <stop offset=".55" stopColor="#E8B894" />
          <stop offset="1" stopColor="#C7372F" />
        </linearGradient>
        <linearGradient id="ppHillA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A80000" />
          <stop offset="1" stopColor="#3b0a09" />
        </linearGradient>
        <linearGradient id="ppHillB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A0000" />
          <stop offset="1" stopColor="#1C0807" />
        </linearGradient>
        <radialGradient id="ppSun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#F9EAD6" stopOpacity="1" />
          <stop offset="1" stopColor="#F9EAD6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#ppSky)" />
      <circle cx="268" cy="150" r="120" fill="url(#ppSun)" opacity=".9" />
      <path d="M-10 270 L90 190 L150 235 L230 150 L330 245 L410 200 V520 H-10Z" fill="#C7372F" opacity=".55" />
      <path d="M-10 330 C60 270 120 250 200 270 S340 250 410 300 V520 H-10Z" fill="url(#ppHillA)" />
      <path d="M-10 400 C80 350 160 360 230 385 S350 380 410 360 V520 H-10Z" fill="url(#ppHillB)" />
      <path className="pp-art-trail" d="M70 520 C160 470 90 430 190 400 S330 370 240 335 S170 300 215 262" />
      <g transform="translate(215 262)">
        <path d="M0 0V-34" stroke="#F9EAD6" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M1 -34 L22 -27 L1 -19Z" fill="#E50914" />
      </g>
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
            {H.title.split(' ').map((w, i) => <span key={w} className={i ? 'o' : ''}>{w}</span>)}
          </h1>
          <p className="ab-sub ab-in pp-sub" style={{ '--d': '200ms' }}>{H.sub}</p>
          <p className="pp-desc ab-in" style={{ '--d': '280ms' }}>{H.desc}</p>
          <div className="vy-chips ab-in" style={{ '--d': '360ms' }}>
            {H.chips.map((c, i) => <span key={c} style={{ '--i': i }}><i />{c}</span>)}
          </div>
          <div className="pp-cta ab-in" style={{ '--d': '440ms' }}>
            <button className="btn btn-dark" onClick={() => goTo('arti')}><span>Mulai perjalanan</span><Icon name="arrow" size={16} className="btn-ic" /></button>
            <button className="btn btn-outline" onClick={() => goTo('jejak')}><span>Lihat jejak</span><Icon name="play" size={14} className="btn-ic" /></button>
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
            <span className="pp-orb o1" aria-hidden="true"><Icon name="flag" size={16} /></span>
            <span className="pp-orb o2" aria-hidden="true"><Icon name="star" size={16} /></span>
          </div>
        </div>
      </div>
      <a className="vy-scroll" href="/project/pinnacle" onClick={(e) => { e.preventDefault(); goTo('arti'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
      {coverModal}
    </section>
  );
}

/* ================= SUB NAV ================= */
export function SubNav({ nav = D.nav }) {
  const ids = nav.map(([id]) => id);
  const active = useScrollSpy(ids);
  const barRef = useRef(null);
  useEffect(() => {
    const bar = barRef.current;
    const el = bar?.querySelector('.on');
    if (bar && el) bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [active]);
  return (
    <div className="vy-sub">
      <div className="ab-wrap">
        <nav className="vy-sub-bar" ref={barRef} aria-label="Navigasi halaman">
          {nav.map(([id, label]) => (
            <button key={id} className={active === id ? 'on' : ''} onClick={() => goTo(id)}>{label}</button>
          ))}
        </nav>
      </div>
    </div>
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
              <small>Nilai utama</small>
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

/* ================= BERJALAN BERSAMA ================= */
function Together() {
  const T = D.together;
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className="ab-sec pp-together" id="bersama">
      <div className="ab-wrap">
        <SectionHead eyebrow={T.eyebrow} title={T.title} accent={T.accent} ghost="BERSAMA" />
        <div ref={ref} className={`pp-tg-card ${inView ? 'in' : ''}`}>
          <div className="pp-tg-glow" aria-hidden="true" />
          <p className="pp-tg-lead">{T.lead} <em>{T.leadStrong}</em></p>
          <p className="pp-tg-body">{T.body}</p>
          <ul className="pp-verbs">
            {T.verbs.map((v, i) => (
              <li key={v.label} style={{ '--i': i }}><span><Icon name={v.icon} size={18} /></span>{v.label}</li>
            ))}
          </ul>
          <p className="pp-closing">
            <span>{T.closing[0]}</span>
            <b>{T.closing[1]}</b>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ================= JEJAK ================= */
export function Video({ data = D.traces }) {
  const V = data;
  /* Tanpa cover/poster: video langsung tampil dan bisa diputar. "#t=0.001" membuat browser
     (termasuk Safari iOS) menampilkan frame pertama video sebagai tampilan awal. */
  return (
    <div className="pp-video">
      {V.youtubeId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${V.youtubeId}?rel=0`}
          title={V.videoLabel}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : V.src ? (
        <video src={`${V.src}#t=0.001`} controls playsInline preload="metadata" aria-label={V.videoLabel} />
      ) : (
        <div className="pp-video-soon" role="img" aria-label={`${V.videoLabel} segera hadir`}>
          <span className="pp-video-bg" aria-hidden="true"><VMark mono /></span>
          <span className="pp-video-cap"><Icon name="camera" size={14} />{V.videoLabel}<em>Segera hadir</em></span>
        </div>
      )}
    </div>
  );
}

function Traces() {
  const V = D.traces;
  return (
    <section className="ab-sec pp-traces" id="jejak">
      <div className="ab-wrap">
        <SectionHead eyebrow={V.eyebrow} title={V.title} accent={V.accent} ghost="JEJAK" desc={V.desc} />
        <Reveal className="pp-note"><Icon name="footprints" size={16} /><p>{V.note}</p></Reveal>
        <Reveal><Video /></Reveal>
      </div>
    </section>
  );
}

/* ================= OUTRO + PROJECT LAIN ================= */
export function Outro({ data = D.outro, current = 'project-pinnacle', className = '' }) {
  const O = data;
  const projects = navItems.find((n) => n.id === 'project').children;
  return (
    <section className={`ab-sec pp-outro ${className}`}>
      <div className="ab-wrap">
        <Reveal className="pp-outro-card">
          <VMark className="pp-outro-mark" mono />
          <h2>{O.line} <em>{O.accent}</em></h2>
          {O.tag && <span className="pp-outro-tag">{O.tag}</span>}
          <button className="btn btn-cream" onClick={() => navigate('home')}><span>Kembali ke beranda</span><Icon name="arrow" size={16} className="btn-ic" /></button>
        </Reveal>

        <Reveal className="pp-more">
          <p className="ab-eyebrow"><VMark className="eyebrow-mark" /><i />Project VYRÉZTA</p>
          <div className="pp-more-list">
            {projects.map((p, i) =>
              p.soon ? (
                <span key={p.label} className="pp-more-i soon"><b>{p.label}</b><em>Segera</em></span>
              ) : (
                <a key={p.label} className={`pp-more-i ${p.to === current ? 'on' : ''}`} href={ROUTE_PATH[p.to]} onClick={(e) => { e.preventDefault(); navigate(p.to); }} style={{ '--i': i }}>
                  <b>{p.label}</b><em>{p.to === current ? 'Kamu di sini' : 'Buka'}</em>
                </a>
              )
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function ProjectPinnacle() {
  return (
    <main className="ab vy pp">
      <Hero />
      <SubNav />
      <Meaning />
      <CrossMarquee {...D.marquees.first} />
      <Philosophy />
      <Together />
      <CrossMarquee {...D.marquees.second} />
      <Traces />
      <Outro />
    </main>
  );
}
