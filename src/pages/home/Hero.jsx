import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VMark } from '../../common/components/Logo';
import { Button } from '../../common/components/Common';
import Icon from '../../common/components/Icons';
import { heroSlides, site } from '../../common/data/content';
import { goTo, prefersReducedMotion } from '../../common/hooks/hooks';

/**
 * Garis kontur topografi (dibangkitkan, tanpa aset gambar).
 * 16 garis dibagi ke 2 lapisan SVG; yang dianimasikan adalah lapisan-nya (transform di GPU),
 * bukan tiap <path> (yang memaksa repaint SVG di setiap frame). Tiap lapisan bergoyang dengan fase berbeda
 * (selisih setengah siklus) sehingga garis tetap terlihat "bernapas" bergantian. Dua lapisan (bukan empat)
 * berarti separuh memori GPU dan separuh pekerjaan komposit untuk lapisan seukuran layar penuh.
 */
const CONTOUR_LAYERS = 2;
function Contours() {
  const layers = useMemo(() => {
    const out = Array.from({ length: CONTOUR_LAYERS }, () => []);
    const cx = 900, cy = 420;
    for (let k = 0; k < 16; k++) {
      const base = 70 + k * 52;
      let d = '';
      const N = 48;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const w = 1 + 0.16 * Math.sin(a * 3 + k * 0.6) + 0.09 * Math.sin(a * 5 - k * 0.9) + 0.05 * Math.cos(a * 2 + k);
        const r = base * w;
        const x = cx + Math.cos(a) * r * 1.45;
        const y = cy + Math.sin(a) * r * 0.9;
        d += (i ? 'L' : 'M') + x.toFixed(0) + ' ' + y.toFixed(0);
      }
      out[k % CONTOUR_LAYERS].push(d + 'Z');
    }
    return out;
  }, []);
  return (
    <div className="contours" aria-hidden="true">
      {layers.map((paths, l) => (
        <svg key={l} className="contour-layer" style={{ '--l': l }} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {paths.map((d, i) => <path key={i} d={d} />)}
        </svg>
      ))}
    </div>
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
    <span className="split">
      <span className="sr-only">{text}</span>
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
  const [live, setLive] = useState(true); // false saat hero sudah di luar layar -> semua animasi & slider dijeda
  const [started, setStarted] = useState(false); // false = slide pertama masih tampil pertama kali (tanpa animasi tirai, langsung terlihat)
  const [rest, setRest] = useState(false); // foto slide 2 & 3 baru diunduh setelah halaman tenang (foto pertama = LCP tidak berebut bandwidth)
  const paused = hold || !live;
  const stage = useRef(null);
  const cur = useRef(0);
  const clearPrev = useRef(0);

  const go = useCallback((n) => {
    if (n === cur.current) return;
    setStarted(true);
    setRest(true);
    setPrev(cur.current);
    cur.current = n;
    setSlide(n);
    clearTimeout(clearPrev.current);
    clearPrev.current = setTimeout(() => setPrev(-1), 1400);
  }, []);

  useEffect(() => () => clearTimeout(clearPrev.current), []);

  // setelah hero tampil dan browser senggang, unduh foto slide berikutnya
  useEffect(() => {
    if (!ready || rest) return undefined;
    let id = 0;
    const run = () => setRest(true);
    if (window.requestIdleCallback) id = requestIdleCallback(run, { timeout: 2500 });
    else id = setTimeout(run, 1500);
    return () => { if (window.cancelIdleCallback && window.requestIdleCallback) cancelIdleCallback(id); else clearTimeout(id); };
  }, [ready, rest]);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const t = setInterval(() => go((cur.current + 1) % heroSlides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [paused, go]);

  // Jeda animasi (kontur, api, kilau, slider) saat hero tidak terlihat: hemat CPU/GPU/baterai di HP
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // parallax mouse
  // Dibatasi 1x per frame (rAF) dan langsung mengubah transform 3 elemen saja, tidak lagi mengubah variabel CSS
  // di <section> (yang memaksa browser menghitung ulang style seluruh isi hero di setiap gerakan mouse).
  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion() || !matchMedia('(hover:hover)').matches) return;
    const layers = [
      [el.querySelector('.contours'), -18, -12],
      [el.querySelector('.hero-bgmark'), 26, 18],
      [el.querySelector('.hero-card'), -12, -10],
    ];
    let raf = 0, cx = 0, cy = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const x = (cx - r.left) / r.width - 0.5;
      const y = (cy - r.top) / r.height - 0.5;
      for (const [node, kx, ky] of layers) {
        if (node) node.style.transform = `translate3d(${(x * kx).toFixed(1)}px, ${(y * ky).toFixed(1)}px, 0)`;
      }
    };
    const move = (e) => {
      cx = e.clientX; cy = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', move, { passive: true });
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="home" className={`hero ${ready ? 'ready' : ''} ${live ? '' : 'off'}`} ref={stage}>
      <Contours />
      <VMark className="hero-bgmark" />

      <div className="hero-stage">
        <h1 className="hero-title" aria-label={`Welcome to ${site.name}`}>
          <span className="t1"><Split text="WELCOME " /><em><Split text="TO" base={420} /></em></span>
          <span className="t2 outline"><Split text={site.name} base={560} /></span>
        </h1>

        <div className="hero-card" onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setHold(false)}>
          <div className="hero-card-in">
            {heroSlides.map((s, i) => (
              <div key={i} className={`slide ${slide === i ? 'on' : ''} ${prev === i ? 'prev' : ''} ${i === 0 && !started ? 'first' : ''}`} aria-hidden={slide !== i}>
                {site.heroImages[i] ? <img src={i === 0 || rest ? site.heroImages[i] : undefined} alt="" width={i === 0 ? 680 : 820} height={i === 0 ? 511 : 1092} decoding={i === 0 ? 'sync' : 'async'} draggable="false" fetchPriority={i === 0 ? 'high' : 'low'} /> : <SlideArt i={i} />}
              </div>
            ))}
            <i key={`sw${slide}`} className="slide-sweep" aria-hidden="true" />
            <div className="slide-count">
              <span>{String(slide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}</span>
              <span className={`dots ${paused ? 'held' : ''}`}>
                {heroSlides.map((_, i) => (
                  <button key={`${i}-${slide === i ? slide : ''}-${paused}`} className={slide === i ? 'on' : ''} onClick={() => go(i)} aria-label={`Slide ${i + 1}`} />
                ))}
              </span>
            </div>
          </div>
          <div className="hero-tag">
            <b>{site.name} FANBASE</b>
            <span><i /> {heroSlides[slide].tag}</span>
          </div>
        </div>

        <aside className="hero-side">
          <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Fanbase {site.name}</p>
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