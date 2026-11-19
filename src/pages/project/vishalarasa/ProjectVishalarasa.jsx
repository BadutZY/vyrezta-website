import { Fragment, useRef } from 'react';
import Icon from '../../../common/components/Icons';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Photo, Topo } from '../../about/kimmy/AboutKimmy';
import { Outro, SubNav, Video, useFlow } from '../pinnacle/ProjectPinnacle';
import * as D from './data/vishalarasa';
import { goTo } from '../../../common/hooks/hooks';

/* ---------- ilustrasi cover bawaan: riak rasa yang meluas ---------- */
function CoverArt() {
  return (
    <svg className="pp-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="vhBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9EAD6" />
          <stop offset=".55" stopColor="#E8B894" />
          <stop offset="1" stopColor="#A80000" />
        </linearGradient>
        <radialGradient id="vhCore" cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#F9EAD6" />
          <stop offset=".45" stopColor="#E50914" />
          <stop offset="1" stopColor="#7A0000" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#vhBg)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} className="vh-wave" cx="200" cy="255" r="40" fill="none" stroke="#fff" strokeWidth="2.5" style={{ '--i': i }} />
      ))}
      {[70, 110, 150, 190, 230].map((r, i) => (
        <circle key={r} cx="200" cy="255" r={r} fill="none" stroke="#7A0000" strokeOpacity={0.28 - i * 0.04} strokeDasharray={i % 2 ? '4 8' : 'none'} />
      ))}
      <circle className="vh-core" cx="200" cy="255" r="46" fill="url(#vhCore)" />
      <circle cx="186" cy="241" r="9" fill="#fff" opacity=".7" />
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
          <h1 className="pp-title vh-title ab-in" style={{ '--d': '120ms' }}><span className="o">{H.title}</span></h1>
          <p className="ab-sub ab-in pp-sub" style={{ '--d': '200ms' }}>{H.sub}</p>
          <p className="pp-desc ab-in" style={{ '--d': '280ms' }}>{H.desc}</p>
          <div className="vy-chips ab-in" style={{ '--d': '360ms' }}>
            {H.chips.map((c, i) => <span key={c} style={{ '--i': i }}><i />{c}</span>)}
          </div>
          <div className="pp-cta ab-in" style={{ '--d': '440ms' }}>
            <button className="btn btn-dark" onClick={() => goTo('arti')}><span>Rasakan maknanya</span><Icon name="arrow" size={16} className="btn-ic" /></button>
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
            <span className="pp-orb o1" aria-hidden="true"><Icon name="heart" size={16} /></span>
            <span className="pp-orb o2" aria-hidden="true"><Icon name="star" size={16} /></span>
          </div>
        </div>
      </div>
      <a className="vy-scroll" href="/project/vishalarasa" onClick={(e) => { e.preventDefault(); goTo('arti'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
      {coverModal}
    </section>
  );
}

/* ================= ARTI (dua kata) ================= */
function Meaning() {
  const M = D.meaning;
  return (
    <section className="ab-sec pp-meaning" id="arti">
      <div className="ab-wrap">
        <SectionHead eyebrow={M.eyebrow} title={M.title} accent={M.accent} ghost="ARTI" desc={M.intro} />
        <div className="vh-words">
          {M.words.map((w, i) => (
            <Fragment key={w.word}>
              {i > 0 && <span className="vh-plus" aria-hidden="true"><Icon name="plus" size={22} stroke={3} /></span>}
              <Reveal delay={i * 120} className="vh-word">
                <span className="vh-script" lang="sa">{w.script}</span>
                <h3>{w.word}</h3>
                <p>{w.meaning}</p>
                <span className="vh-no">{String(i + 1).padStart(2, '0')}</span>
              </Reveal>
            </Fragment>
          ))}
        </div>
        <Reveal className="pp-statement vh-result">
          <Icon name="star" size={18} className="pp-statement-ic" />
          <p className="pp-lead">{M.lead} <mark>{M.leadStrong}</mark></p>
          <p className="pp-body">{M.body}</p>
        </Reveal>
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
            <Reveal className="pp-quote-card vh-quote">
              <VMark className="pp-quote-mark" mono />
              <small>Makna</small>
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
  const [open, modal] = usePhotoModal(M.photos.map((p) => ({ src: p.src, alt: p.caption, label: p.caption })));
  return (
    <section className="ab-sec vh-moments" id="momen">
      <div className="ab-wrap">
        <SectionHead eyebrow={M.eyebrow} title={M.title} accent={M.accent} ghost="MOMEN" desc={M.desc} />
        <div className="vh-gal">
          {M.photos.map((p, i) => (
            <Reveal key={i} as="figure" delay={(i % 3) * 90} className={`vh-gal-i g${i}`}>
              <Photo src={p.src} alt={p.caption} tone={i} />
              {p.src && <ZoomTrigger onOpen={(e) => open(i, e)} label={`Perbesar ${p.caption}`} />}
              <figcaption><Icon name="camera" size={13} />{p.caption}</figcaption>
            </Reveal>
          ))}
        </div>
        {modal}
        <Reveal className="pp-note sr-note"><Icon name="footprints" size={16} /><p>{M.note}</p></Reveal>
      </div>
    </section>
  );
}

/* ================= VIDEO ================= */
function VideoSection() {
  return (
    <section className="ab-sec pp-traces vh-video" id="video">
      <div className="ab-wrap">
        <Reveal><Video data={D.video} /></Reveal>
      </div>
    </section>
  );
}

export default function ProjectVishalarasa() {
  return (
    <main className="ab vy pp vh">
      <Hero />
      <SubNav nav={D.nav} />
      <Meaning />
      <CrossMarquee {...D.marquees.first} />
      <Philosophy />
      <Moments />
      <VideoSection />
      <CrossMarquee {...D.marquees.second} />
      <Outro data={D.outro} current="project-vishalarasa" />
    </main>
  );
}
