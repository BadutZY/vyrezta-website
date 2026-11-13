import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VMark } from './Logo';
import { Button } from './Common';
import Icon from './Icons';
import { heroSlides, site } from '../data/content';
import { goTo, prefersReducedMotion } from '../hooks/hooks';

/** Garis kontur topografi (dibangkitkan, tanpa aset gambar). */
function Contours() {
  const paths = useMemo(() => {
    const out = [];
    const cx = 900, cy = 420;
    for (let k = 0; k < 16; k++) {
      const base = 70 + k * 52;
      let d = '';
      const N = 64;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const w = 1 + 0.16 * Math.sin(a * 3 + k * 0.6) + 0.09 * Math.sin(a * 5 - k * 0.9) + 0.05 * Math.cos(a * 2 + k);
        const r = base * w;
        const x = cx + Math.cos(a) * r * 1.45;
        const y = cy + Math.sin(a) * r * 0.9;
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      out.push(d + 'Z');
    }
    return out;
  }, []);
  return (
    <svg className="contours" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} style={{ '--i': i }} />)}
    </svg>
  );
}

/** Ilustrasi pengganti foto: dibuat dari lambang + garis grid. */
function SlideArt({ i }) {
  return (
    <div className={`art art-${i}`}>
      <div className="art-sun" />
      <VMark className="art-mark" />
      <div className="art-grid" />
      <div className="art-label"><small>0{i + 1}</small><b>{heroSlides[i].title}</b></div>
    </div>
  );
}

function Split({ text, base = 0 }) {
  return (
    <span className="split" aria-label={text}>
      {[...text].map((c, i) => (
        <span className="ch" key={i} aria-hidden="true" style={{ '--d': `${base + i * 45}ms` }}>
          <span>{c === ' ' ? ' ' : c}</span>
        </span>
      ))}
    </span>
  );
}

const SLIDE_MS = 5200;

export default function Hero({ ready }) {
  const [slide, setSlide] = useState(0);
  const [prev, setPrev] = useState(-1); // slide yang sedang keluar (tetap terlihat sampai transisi selesai)
  const [hold, setHold] = useState(false);
  const stage = useRef(null);
  const cur = useRef(0);
  const clearPrev = useRef(0);

  const go = useCallback((n) => {
    if (n === cur.current) return;
    setPrev(cur.current);
    cur.current = n;
    setSlide(n);
    clearTimeout(clearPrev.current);
    clearPrev.current = setTimeout(() => setPrev(-1), 1400);
  }, []);

  useEffect(() => () => clearTimeout(clearPrev.current), []);

  useEffect(() => {
    if (hold || prefersReducedMotion()) return;
    const t = setInterval(() => go((cur.current + 1) % heroSlides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [hold, go]);

  // parallax mouse
  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion() || !matchMedia('(hover:hover)').matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, []);

  return (
    <section id="home" className={`hero ${ready ? 'ready' : ''}`} ref={stage}>
      <Contours />
      <VMark className="hero-bgmark" />

      <div className="hero-stage">
        <h1 className="hero-title" aria-label={`Welcome to ${site.name}`}>
          <span className="t1"><Split text="WELCOME " /><em><Split text="TO" base={420} /></em></span>
          <span className="t2 outline"><Split text={site.name} base={560} /></span>
        </h1>

        <div className="hero-card" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
          <div className="hero-card-in">
            {heroSlides.map((s, i) => (
              <div key={i} className={`slide ${slide === i ? 'on' : ''} ${prev === i ? 'prev' : ''}`} aria-hidden={slide !== i}>
                {site.heroImages[i] ? <img src={site.heroImages[i]} alt="" /> : <SlideArt i={i} />}
              </div>
            ))}
            <i key={`sw${slide}`} className="slide-sweep" aria-hidden="true" />
            <div className="slide-count">
              <span>{String(slide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}</span>
              <span className={`dots ${hold ? 'held' : ''}`}>
                {heroSlides.map((_, i) => (
                  <button key={`${i}-${slide === i ? slide : ''}-${hold}`} className={slide === i ? 'on' : ''} onClick={() => go(i)} aria-label={`Slide ${i + 1}`} />
                ))}
              </span>
            </div>
          </div>
          <div className="hero-tag">
            <b>{site.name} FANBASE</b>
            <span><i /> {heroSlides[slide].tag}</span>
          </div>
          <div className="flame" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        </div>

        <aside className="hero-side">
          <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Official fanbase {site.name}</p>
          <p className="hero-hello">Home of {site.name}’s <span className="caret" /></p>
          <p className="hero-lead">
            From first support to endless memories. {site.name} menyambut setiap pendukung dengan kehangatan yang sama, menciptakan kenangan indah di setiap babak berikutnya.
          </p>
          <div className="hero-cta">
            <Button variant="dark" onClick={() => goTo('info')} className="btn-block">Kenali VYRÉZTA</Button>
            <Button variant="outline" icon="play" onClick={() => goTo('video')} className="btn-block">Tonton video</Button>
          </div>
          <button className="scroll-hint" onClick={() => goTo('info')} aria-label="Gulir ke bawah">
            <Icon name="arrowUp" size={14} className="down" /> Gulir
          </button>
        </aside>
      </div>
    </section>
  );
}
