import Icon from '../../../common/components/Icons';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Photo, Topo } from '../../about/kimmy/AboutKimmy';
import { Outro, SubNav, Video } from '../pinnacle/ProjectPinnacle';
import * as D from './data/nalura';
import { goTo } from '../../../common/hooks/hooks';

/* ---------- daun gugur & cahaya senja (dekoratif, deterministik) ---------- */
const LEAVES = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 14 + r(2) * 12, dl: -r(3) * 26, s: 14 + r(4) * 16, sw: (r(5) - 0.5) * 220, rot: 180 + r(6) * 360, tone: r(7) > 0.5 ? 'a' : 'b' };
});
function Leaves() {
  return (
    <div className="nx-fall" aria-hidden="true">
      {LEAVES.map((l, i) => (
        <svg key={i} className={`nx-leaf ${l.tone}`} viewBox="0 0 24 24" style={{ '--x': `${l.x}%`, '--d': `${l.d}s`, '--dl': `${l.dl}s`, '--s': `${l.s}px`, '--sway': `${l.sw}px`, '--rot': `${l.rot}deg` }}>
          <path d="M12 2C6 6 4 12 8 18c2 3 6 4 8 2 3-3 2-10-4-18Z" />
          <path d="M12 6c-1 4-1 8 0 13" className="v" />
        </svg>
      ))}
    </div>
  );
}

/* ---------- ilustrasi cover bawaan: piknik di bawah langit senja ---------- */
function CoverArt() {
  return (
    <svg className="pp-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="nxSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a3a1a" />
          <stop offset=".35" stopColor="#E8650C" />
          <stop offset=".7" stopColor="#F5C08E" />
          <stop offset="1" stopColor="#FFF2E0" />
        </linearGradient>
        <radialGradient id="nxSun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFF7E8" />
          <stop offset=".35" stopColor="#FFD9A0" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFB35C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#nxSky)" />
      <circle className="nx-sun" cx="280" cy="250" r="150" fill="url(#nxSun)" />
      <path d="M-10 330 C60 300 120 310 190 325 S330 310 410 300 V520 H-10Z" fill="#7a3a1a" opacity=".55" />
      <path d="M-10 390 C80 360 160 372 240 388 S350 380 410 365 V520 H-10Z" fill="#4a2410" />
      <g>
        <rect x="186" y="150" width="22" height="240" rx="6" fill="#2c1408" />
        <path d="M120 170 C110 120 170 70 200 82 C240 62 300 110 280 170 C300 200 240 215 200 195 C160 215 105 200 120 170Z" fill="#E8650C" opacity=".92" />
        <path d="M150 150 C150 120 190 100 215 112 C250 104 270 130 255 154 C240 176 190 170 150 150Z" fill="#F5A35A" opacity=".85" />
      </g>
      <path d="M70 450 L330 450 L350 490 L50 490Z" fill="#FFF2E0" opacity=".92" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={76 + i * 40} y="452" width="20" height="36" fill="#E8650C" opacity=".5" transform={`skewX(${i % 2 ? -14 : 14})`} />
      ))}
      <ellipse cx="200" cy="448" rx="26" ry="14" fill="#4a2410" />
    </svg>
  );
}

/* ================= HERO ================= */
function Hero() {
  const H = D.hero;
  const [openCover, coverModal] = usePhotoModal([{ src: H.cover, alt: H.coverAlt, label: H.hashtag }]);
  return (
    <section className="ab-hero nx-hero" id="atas">
      <Topo />
      <span className="nx-bokeh b1" aria-hidden="true" /><span className="nx-bokeh b2" aria-hidden="true" /><span className="nx-bokeh b3" aria-hidden="true" />
      <div className="ab-wrap nx-hero-grid">
        <div className="pp-hero-r nx-poster-wrap ab-in" style={{ '--d': '100ms' }}>
          <div className="pp-poster">
            <span className="pp-ring r1" aria-hidden="true" />
            <figure className="pp-frame">
              {H.cover ? <><img src={H.cover} alt={H.coverAlt} draggable="false" /><ZoomTrigger onOpen={(e) => openCover(0, e)} label="Perbesar cover" /></> : <CoverArt />}
              <figcaption><VMark className="pp-frame-mark" mono />Seitansai</figcaption>
            </figure>
            <span className="pp-orb o1" aria-hidden="true"><Icon name="sun" size={16} /></span>
            <span className="pp-orb o2" aria-hidden="true"><Icon name="heart" size={16} /></span>
          </div>
        </div>

        <div className="nx-hero-l">
          <p className="nx-tagline ab-in" style={{ '--d': '0ms' }}><i />{H.tagline}<i /></p>
          <h1 className="nx-title ab-in" style={{ '--d': '100ms' }}>
            <span>{H.title[0]}</span> <b>{H.title[1]}</b>
          </h1>
          <p className="nx-sub ab-in" style={{ '--d': '180ms' }}>{H.sub}</p>
          <span className="nx-rule ab-in" style={{ '--d': '240ms' }} aria-hidden="true"><i /><em /><i /></span>
          <p className="nx-quote ab-in" style={{ '--d': '300ms' }}>“{H.quote}”</p>
          <p className="nx-desc ab-in" style={{ '--d': '380ms' }}>{H.desc}</p>
          <p className="nx-hash ab-in" style={{ '--d': '460ms' }}><Icon name="hash" size={13} />{H.hashtag.replace('#', '')}</p>
          <div className="pp-cta ab-in" style={{ '--d': '540ms' }}>
            <button className="btn btn-dark" onClick={() => goTo('tentang')}><span>Hadir bersama</span><Icon name="arrow" size={16} className="btn-ic" /></button>
            <button className="btn btn-outline" onClick={() => goTo('moment')}><span>Lihat momen</span><Icon name="camera" size={14} className="btn-ic" /></button>
          </div>
        </div>
      </div>
      <a className="vy-scroll" href="/project/nalura" onClick={(e) => { e.preventDefault(); goTo('tentang'); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
      {coverModal}
    </section>
  );
}

/* ================= TENTANG ================= */
function About() {
  const A = D.about;
  return (
    <section className="ab-sec nx-about" id="tentang">
      <div className="ab-wrap">
        <SectionHead eyebrow={A.eyebrow} title={A.title} accent={A.accent} ghost="SENJA" />
        <Reveal className="nx-letter">
          <span className="nx-letter-sun" aria-hidden="true" />
          {A.paragraphs.map((t, i) => <p key={i} className={i === 0 ? 'first' : ''}>{t}</p>)}
          <span className="nx-dots" aria-hidden="true"><i /><i /><i /></span>
        </Reveal>
        <ul className="nx-keys">
          {A.keywords.map((k, i) => (
            <Reveal as="li" key={k.label} delay={i * 100}><span><Icon name={k.icon} size={18} /></span>{k.label}</Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================= GALERI (dipakai 3 bagian) ================= */
function Gallery({ id, data, layout }) {
  const [open, modal] = usePhotoModal(data.photos.map((p) => ({ src: p.src, alt: p.caption, label: `${data.title} · ${p.caption}` })));
  return (
    <section className="ab-sec nx-gal-sec" id={id}>
      <div className="ab-wrap">
        <SectionHead eyebrow={data.eyebrow} title={data.title} accent={data.accent} ghost={id === 'dokumentasi' ? 'FOTO' : id === 'moment' ? 'MOMEN' : 'FAMILY'} desc={data.desc} />
        <div className={`nx-gal ${layout}`}>
          {data.photos.map((p, i) => (
            <Reveal key={i} as="figure" delay={(i % 4) * 90} className={`nx-gal-i g${i}`}>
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
function VideoSection() {
  return (
    <section className="ab-sec nx-video" id="video">
      <div className="ab-wrap">
        <SectionHead eyebrow={D.video.eyebrow} title={D.video.title} accent={D.video.accent} ghost="VIDEO" />
        <Reveal><Video data={D.video} /></Reveal>
      </div>
    </section>
  );
}

export default function ProjectNalura() {
  return (
    <main className="ab vy pp nx">
      <Leaves />
      <Hero />
      <SubNav nav={D.nav} />
      <About />
      <CrossMarquee {...D.marquees.first} />
      <Gallery id="dokumentasi" data={D.docs} layout="four" />
      <Gallery id="moment" data={D.moment} layout="moment" />
      <Gallery id="family" data={D.family} layout="duo" />
      <VideoSection />
      <CrossMarquee {...D.marquees.second} />
      <Outro data={D.outro} current="project-nalura" className="nx-outro" />
    </main>
  );
}
