import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../common/components/Icons';
import { VMark } from '../../common/components/Logo';
import { Button, CrossMarquee, Reveal } from '../../common/components/Common';
import { Topo } from '../about/kimmy/AboutKimmy';
import * as D from './data/gallery';
import { goTo, lockScroll, navigate, prefersReducedMotion, useInView } from '../../common/hooks/hooks';

/* ============================================================
   Utilitas
   ============================================================ */
const pad = (n) => String(n).padStart(2, '0');

/** Cache rasio asli foto (lebar / tinggi) setelah gambar termuat. */
const RATIO = new Map();
const ratioOf = (p) => RATIO.get(p.id) || p.ratio || 1.5;
const rememberRatio = (p, img) => {
  if (img && img.naturalWidth && img.naturalHeight) RATIO.set(p.id, img.naturalWidth / img.naturalHeight);
};

const byId = Object.fromEntries(D.photos.map((p, i) => [p.id, { p, n: i }]));

/** Foto asli bila `src` terisi, jika tidak: ilustrasi bawaan (nomor + lambang). */
function Pic({ p, n, className = '', eager = false, contain = false, onLoad }) {
  if (p.src) {
    return (
      <img
        className={`glr-img ${contain ? 'contain' : ''} ${className}`}
        src={p.src}
        alt={p.alt || p.title}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
        onLoad={(e) => { rememberRatio(p, e.currentTarget); onLoad?.(e); }}
      />
    );
  }
  return (
    <div className={`glr-art ph-${n % 4} ${className}`} role="img" aria-label={p.alt || p.title}>
      <span className="glr-art-lines" aria-hidden="true" />
      <VMark className="glr-art-mark" mono />
      <b className="glr-art-no" aria-hidden="true">{pad(n + 1)}</b>
    </div>
  );
}

/* ============================================================
   HERO – kolase foto + cincin teks berputar
   ============================================================ */
function Wall({ onOpen }) {
  const ref = useRef(null);
  const items = D.hero.featured.map((id) => byId[id]).filter(Boolean);

  // parallax halus mengikuti pointer
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const on = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const off = () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); };
    el.addEventListener('pointermove', on);
    el.addEventListener('pointerleave', off);
    return () => { el.removeEventListener('pointermove', on); el.removeEventListener('pointerleave', off); };
  }, []);

  return (
    <div className="glr-wall" ref={ref}>
      <span className="glr-wall-glow" aria-hidden="true" />
      {items.map(({ p, n }, k) => (
        <button
          key={p.id}
          className={`glr-wf f${k + 1}`}
          style={{ '--k': k }}
          onClick={(e) => onOpen(D.photos.indexOf(p), e.currentTarget)}
          aria-label={`Buka foto: ${p.title}`}
        >
          <span className="glr-wf-in">
            <span className="glr-wf-img"><Pic p={p} n={n} eager /></span>
            <span className="glr-wf-cap">{p.tag}</span>
          </span>
        </button>
      ))}

      <span className="glr-seal" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <defs><path id="glRing" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
          <text><textPath href="#glRing" startOffset="0">VYRÉZTA • GALLERY • MOMEN BERSAMA • </textPath></text>
        </svg>
        <i><Icon name="camera" size={22} /></i>
      </span>
    </div>
  );
}

function Hero({ total, albums, onOpen }) {
  const H = D.hero;
  return (
    <section className="ab-hero vy-hero glr-hero" id="atas">
      <Topo />
      <div className="ab-wrap vy-hero-grid">
        <div className="vy-hero-l">
          <p className="ab-eyebrow ab-in" style={{ '--d': '0ms' }}><VMark className="eyebrow-mark" /><i />{H.eyebrow}</p>
          <h1 className="vy-title ab-in" style={{ '--d': '80ms' }}>
            <span>{H.kicker}</span>
            <b>{H.title}</b>
          </h1>
          <p className="ab-sub ab-in" style={{ '--d': '160ms' }}>{H.sub}</p>
          <p className="vy-intro ab-in" style={{ '--d': '240ms' }}>{H.intro}</p>
          <div className="vy-chips ab-in" style={{ '--d': '340ms' }}>
            <span style={{ '--i': 0 }}><i />{total} foto</span>
            <span style={{ '--i': 1 }}><i />{albums} album</span>
            <span style={{ '--i': 2 }}><i />Terus bertambah</span>
          </div>
          <div className="pp-cta ab-in" style={{ '--d': '440ms' }}>
            <Button variant="dark" onClick={() => goTo('galeri')}>Jelajahi galeri</Button>
            <Button variant="outline" icon="users" onClick={() => navigate('gabung')}>Gabung komunitas</Button>
          </div>
        </div>

        <div className="vy-hero-r ab-in" style={{ '--d': '200ms' }}>
          <Wall onOpen={onOpen} />
        </div>
      </div>
      <a className="vy-scroll" href="/gallery" onClick={(e) => { e.preventDefault(); goTo('galeri'); }} aria-label="Gulir ke galeri">
        <span /><small>Gulir</small>
      </a>
    </section>
  );
}

/* ============================================================
   FILTER ALBUM – menempel di bawah header, dengan penanda geser
   ============================================================ */
function Filter({ active, counts, onChange }) {
  const barRef = useRef(null);
  const [ind, setInd] = useState({ x: 0, w: 0 });
  const [ready, setReady] = useState(false); // transisi penanda baru aktif setelah ukuran pertama

  const measure = useCallback(() => {
    const bar = barRef.current;
    const el = bar?.querySelector('button.on');
    if (!bar || !el) return;
    setInd({ x: el.offsetLeft, w: el.offsetWidth });
    const left = el.offsetLeft - bar.clientWidth / 2 + el.offsetWidth / 2;
    if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  useLayoutEffect(measure, [active, measure]);
  useEffect(() => {
    addEventListener('resize', measure);
    // font Anton/Jakarta bisa datang terlambat -> ukur ulang
    document.fonts?.ready?.then(measure);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => { removeEventListener('resize', measure); cancelAnimationFrame(raf); };
  }, [measure]);

  return (
    <div className="glr-filter">
      <div className="ab-wrap">
        <div className="glr-bar" ref={barRef} role="tablist" aria-label="Filter album">
          <i className={`glr-ind ${ready ? 'ready' : ''}`} style={{ transform: `translateX(${ind.x}px)`, width: ind.w }} aria-hidden="true" />
          {D.albums.map((a) => (
            <button
              key={a.id}
              role="tab"
              aria-selected={active === a.id}
              className={active === a.id ? 'on' : ''}
              onClick={() => onChange(a.id)}
            >
              <Icon name={a.icon} size={14} />
              <span>{a.label}</span>
              <em>{counts[a.id]}</em>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   GRID RATA-KANAN-KIRI (justified rows)
   Tiap baris selalu penuh 100% lebar. Lebar tiap foto mengikuti rasio aslinya,
   jadi tinggi semua foto dalam satu baris sama dan tidak ada yang terpotong.
   Jumlah foto per baris dihitung otomatis dari lebar layar.
   ============================================================ */
const gapFor = (w) => (w <= 720 ? 10 : 14);
const targetFor = (w) => (w < 520 ? 230 : w < 860 ? 260 : 330); // tinggi baris yang diinginkan (px)

/** Kelompokkan foto ke baris-baris sehingga tinggi tiap baris mendekati `target`. */
function buildRows(list, W, gap, target) {
  const hOf = (k, sum) => (W - gap * (k - 1)) / sum;
  const rows = [];
  let cur = [];
  let sum = 0;
  list.forEach((p) => {
    const r = ratioOf(p);
    if (cur.length) {
      const hPrev = hOf(cur.length, sum);
      const hNext = hOf(cur.length + 1, sum + r);
      if (hNext < target) {
        if (Math.abs(hPrev - target) < Math.abs(hNext - target)) {
          rows.push({ items: cur, h: hPrev, sum });
          cur = [p]; sum = r;
        } else {
          cur.push(p); sum += r;
          rows.push({ items: cur, h: hNext, sum });
          cur = []; sum = 0;
          return;
        }
        if (hOf(1, sum) < target) { rows.push({ items: cur, h: hOf(1, sum), sum }); cur = []; sum = 0; }
        return;
      }
    }
    cur.push(p); sum += r;
    if (hOf(cur.length, sum) < target) { rows.push({ items: cur, h: hOf(cur.length, sum), sum }); cur = []; sum = 0; }
  });
  if (cur.length) {
    const h = hOf(cur.length, sum);
    // baris terakhir: ikut melebar 100% bila tidak terlalu jarang, kalau tidak pakai tinggi normal
    rows.push(h <= target * 1.3 ? { items: cur, h, sum } : { items: cur, h: target, sum, loose: true });
  }
  return rows;
}

function Tile({ p, n, idx, onOpen, onRatio, style }) {
  const [ref, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
  return (
    <figure ref={ref} className={`glr-i ${inView ? 'in' : ''}`} style={{ '--dl': `${(idx % 4) * 70}ms`, ...style }}>
      <button className="glr-i-btn" data-gid={p.id} onClick={(e) => onOpen(p.id, e.currentTarget)} aria-label={`Perbesar foto: ${p.title}`}>
        <Pic p={p} n={n} onLoad={() => onRatio(p)} />
        <span className="glr-i-shade" aria-hidden="true" />
        <span className="glr-i-zoom" aria-hidden="true"><Icon name="expand" size={16} /></span>
        <span className="glr-i-cap">
          <small>{p.tag}</small>
          <b>{p.title}</b>
        </span>
      </button>
    </figure>
  );
}

function GalleryGrid({ list, swap, onOpen }) {
  const boxRef = useRef(null);
  const [W, setW] = useState(0);
  const [ver, setVer] = useState(0);
  const used = useRef(new Map()); // rasio yang dipakai saat menghitung baris

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setW(Math.floor(el.clientWidth));
    measure();
    if (typeof ResizeObserver === 'undefined') { addEventListener('resize', measure); return () => removeEventListener('resize', measure); }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // hitung ulang bila rasio asli yang terbaca dari gambar berbeda dari data
  const onRatio = useCallback((p) => {
    const before = used.current.get(p.id);
    if (before === undefined || Math.abs(ratioOf(p) - before) > 0.003) setVer((v) => v + 1);
  }, []);

  const gap = gapFor(W);
  const rows = useMemo(() => {
    if (!W) return [];
    const r = buildRows(list, W, gap, targetFor(W));
    r.forEach((row) => row.items.forEach((p) => used.current.set(p.id, ratioOf(p))));
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, W, gap, ver]);

  let idx = 0;
  return (
    <div ref={boxRef} className={`glr-grid ${swap ? 'swap' : ''}`} style={{ '--gap': `${gap}px` }}>
      {rows.map((row, ri) => (
        <div className="glr-row" key={ri}>
          {row.items.map((p) => {
            const r = ratioOf(p);
            const style = row.loose
              ? { flex: '0 0 auto', width: row.h * r, aspectRatio: r }
              : { flex: `${r} 1 0px`, aspectRatio: r };
            return <Tile key={p.id} p={p} n={byId[p.id].n} idx={idx++} onOpen={onOpen} onRatio={onRatio} style={style} />;
          })}
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   LIGHTBOX – modal dengan tombol kiri/kanan
   Animasi buka/tutup terbang dari/ke foto kecil (FLIP), geser antar-foto,
   panah keyboard, geser jari, dan strip thumbnail.
   ============================================================ */
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

function inView(r) {
  return r.width > 0 && r.height > 0 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 0 && r.left < innerWidth;
}

/** Keyframe "terbang" dari kotak foto kecil ke posisi penampil (dengan potongan cover yang sama). */
function flyFrames(frame, target, round) {
  const r = frame.getBoundingClientRect();
  const s = Math.max(target.width / r.width, target.height / r.height);
  const dx = target.left + target.width / 2 - (r.left + r.width / 2);
  const dy = target.top + target.height / 2 - (r.top + r.height / 2);
  const ix = Math.max(0, (r.width - target.width / s) / 2);
  const iy = Math.max(0, (r.height - target.height / s) / 2);
  return {
    from: { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${round / s}px)` },
    to: { transform: 'translate(0, 0) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 14px)' },
  };
}

function Lightbox({ items, start, origin, onClose }) {
  const n = items.length;
  const [i, setI] = useState(start);
  const [prev, setPrev] = useState(null);
  const [dir, setDir] = useState(1);
  const [moved, setMoved] = useState(false); // sudah pernah pindah foto? (pembuka tidak memakai animasi geser)
  const [closing, setClosing] = useState(false);
  const [, tick] = useState(0);

  const rootRef = useRef(null);
  const frameRef = useRef(null);
  const thumbsRef = useRef(null);
  const closeBtn = useRef(null);
  const cur = useRef(start);
  const isClosing = useRef(false);
  const timer = useRef(0);
  const swipe = useRef(null);

  /* ----- pindah foto ----- */
  const to = useCallback((next, d) => {
    if (isClosing.current || next === cur.current) return;
    setPrev({ i: cur.current, d });
    setDir(d);
    setMoved(true);
    cur.current = next;
    setI(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPrev(null), 520);
  }, []);
  const step = useCallback((d) => n > 1 && to((cur.current + d + n) % n, d), [n, to]);
  const jump = (k) => to(k, k > cur.current ? 1 : -1);

  /* ----- tutup (terbang kembali ke foto kecil bila terlihat) ----- */
  const close = useCallback(() => {
    if (isClosing.current) return;
    isClosing.current = true;
    setClosing(true);
    setPrev(null);
    const frame = frameRef.current;
    const reduce = prefersReducedMotion();
    const tile = document.querySelector(`[data-gid="${items[cur.current].id}"]`);
    const rect = tile?.getBoundingClientRect();
    let wait = 360;
    if (frame && !reduce) {
      if (rect && inView(rect)) {
        const { from, to: end } = flyFrames(frame, rect, 22);
        frame.animate([end, from], { duration: 520, easing: EASE, fill: 'forwards' });
        wait = 520;
      } else {
        frame.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.94)' }], { duration: 300, easing: EASE, fill: 'forwards' });
        wait = 320;
      }
    } else wait = 10;
    setTimeout(() => onClose(tile || origin), wait);
  }, [items, onClose, origin]);

  /* ----- buka: terbang dari foto kecil ----- */
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || prefersReducedMotion()) return;
    const rect = origin?.getBoundingClientRect();
    if (rect && inView(rect)) {
      const { from, to: end } = flyFrames(frame, rect, 22);
      frame.animate([from, end], { duration: 640, easing: EASE });
    } else {
      frame.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 420, easing: EASE });
    }
    // eslint-disable-next-line
  }, []);

  /* ----- kunci scroll, sembunyikan latar dari pembaca layar, fokus awal ----- */
  useEffect(() => {
    const root = document.getElementById('root');
    const unlock = lockScroll();
    root?.setAttribute('aria-hidden', 'true');
    closeBtn.current?.focus({ preventScroll: true });
    return () => {
      unlock();
      root?.removeAttribute('aria-hidden');
      clearTimeout(timer.current);
    };
  }, []);

  /* ----- keyboard + perangkap fokus ----- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'Home') { e.preventDefault(); to(0, -1); }
      else if (e.key === 'End') { e.preventDefault(); to(n - 1, 1); }
      else if (e.key === 'Tab') {
        const f = [...rootRef.current.querySelectorAll('button:not([disabled])')];
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [close, step, to, n]);

  /* ----- muat dulu foto tetangga + pusatkan thumbnail aktif ----- */
  useEffect(() => {
    [1, -1, 2].forEach((d) => {
      const p = items[(i + d + n) % n];
      if (p?.src && !RATIO.has(p.id)) {
        const im = new Image();
        im.onload = () => { rememberRatio(p, im); tick((v) => v + 1); };
        im.src = p.src;
      }
    });
    const box = thumbsRef.current;
    const el = box?.querySelector('.on');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [i, items, n]);

  /* ----- geser jari ----- */
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  };

  const p = items[i];
  const frameStyle = (q) => ({ '--r': ratioOf(q) });
  const slide = (q, k, cls, d) => (
    <div className={`glr-lb-slide ${cls}`} style={{ '--dir': d }} key={`${cls}-${k}`}>
      <div className="glr-lb-frame" style={frameStyle(q)} ref={cls.includes('cur') ? frameRef : null}>
        <Pic p={q} n={byId[q.id].n} contain eager onLoad={() => tick((v) => v + 1)} />
      </div>
    </div>
  );

  return createPortal(
    <div
      ref={rootRef}
      className={`glr-lb ${closing ? 'closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Penampil foto galeri"
    >
      <div className="glr-lb-bg" onClick={close} />
      <span className="glr-lb-prog" aria-hidden="true"><i style={{ transform: `scaleX(${(i + 1) / n})` }} /></span>

      <header className="glr-lb-top">
        <span className="glr-lb-count" aria-live="polite">
          <b>{pad(i + 1)}</b><i aria-hidden="true" /><span>{pad(n)}</span>
          <span className="sr-only"> dari {n} foto</span>
        </span>
        <button className="glr-lb-x" onClick={close} ref={closeBtn} aria-label="Tutup penampil foto">
          <Icon name="close" size={20} />
        </button>
      </header>

      {n > 1 && (
        <>
          <button className="glr-lb-nav prev" onClick={() => step(-1)} aria-label="Foto sebelumnya"><Icon name="left" size={24} stroke={2.4} /></button>
          <button className="glr-lb-nav next" onClick={() => step(1)} aria-label="Foto berikutnya"><Icon name="right" size={24} stroke={2.4} /></button>
        </>
      )}

      <div
        className="glr-lb-stage"
        onClick={(e) => { if (e.target === e.currentTarget || e.target.classList.contains('glr-lb-slide')) close(); }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { swipe.current = null; }}
      >
        {prev && slide(items[prev.i], prev.i, 'out', prev.d)}
        {slide(p, i, `cur ${moved ? 'anim' : ''}`, dir)}
      </div>

      <footer className="glr-lb-cap">
        <div key={p.id} className="glr-lb-info">
          <small>{p.tag}</small>
          <h3>{p.title}</h3>
          {p.caption && <p>{p.caption}</p>}
        </div>
        {n > 1 && (
          <div className="glr-lb-thumbs" ref={thumbsRef} role="group" aria-label="Pilih foto">
            {items.map((q, k) => (
              <button key={q.id} className={k === i ? 'on' : ''} onClick={() => jump(k)} aria-label={`Foto ${k + 1}: ${q.title}`} aria-current={k === i ? 'true' : undefined}>
                <Pic p={q} n={byId[q.id].n} />
              </button>
            ))}
          </div>
        )}
      </footer>
    </div>,
    document.body
  );
}

/* ============================================================
   PENUTUP
   ============================================================ */
function Outro() {
  const O = D.cta;
  return (
    <section className="ab-sec vy-outro">
      <div className="ab-wrap">
        <Reveal className="vy-outro-card">
          <div className="vy-outro-glow" aria-hidden="true" />
          <p className="ab-eyebrow"><VMark className="eyebrow-mark" /><i />{O.eyebrow}</p>
          <h2><span>{O.title}</span> <em>{O.accent}</em></h2>
          {O.text.map((t) => <p key={t} className="vy-outro-p">{t}</p>)}
          <p className="vy-outro-w">{O.welcome}</p>
          <div className="vy-outro-cta">
            <Button variant="red" onClick={() => navigate('gabung')}>Gabung VYRÉZTA Family</Button>
            <Button variant="cream" icon="arrowUpRight" onClick={() => navigate('about-vyrezta')}>Kenali VYRÉZTA</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   HALAMAN
   ============================================================ */
export default function Gallery() {
  const [filter, setFilter] = useState('semua');
  const [swap, setSwap] = useState(false);
  const [lb, setLb] = useState(null); // { items, start, origin }
  const swapTimer = useRef(0);
  const lastFocus = useRef(null);

  const counts = useMemo(() => {
    const c = { semua: D.photos.length };
    D.albums.forEach((a) => { if (a.id !== 'semua') c[a.id] = D.photos.filter((p) => p.album === a.id).length; });
    return c;
  }, []);
  const list = useMemo(() => (filter === 'semua' ? D.photos : D.photos.filter((p) => p.album === filter)), [filter]);

  const change = (id) => {
    if (id === filter) return;
    clearTimeout(swapTimer.current);
    if (prefersReducedMotion()) return setFilter(id);
    setSwap(true);
    swapTimer.current = setTimeout(() => { setFilter(id); setSwap(false); }, 260);
  };
  useEffect(() => () => clearTimeout(swapTimer.current), []);

  const openFromGrid = (id, el) => {
    lastFocus.current = el;
    setLb({ items: list, start: Math.max(0, list.findIndex((p) => p.id === id)), origin: el });
  };
  const openFromHero = (index, el) => {
    lastFocus.current = el;
    setLb({ items: D.photos, start: index, origin: el });
  };
  const onClose = (el) => {
    setLb(null);
    const target = el && document.contains(el) ? el : lastFocus.current;
    requestAnimationFrame(() => target?.focus?.({ preventScroll: true }));
  };

  const shown = list.length;
  const albumLabel = D.albums.find((a) => a.id === filter)?.label;

  return (
    <main className="ab vy glr">
      <Hero total={D.photos.length} albums={D.albums.length - 1} onOpen={openFromHero} />
      <CrossMarquee {...D.marquees.first} />

      <Filter active={filter} counts={counts} onChange={change} />

      <section className="ab-sec glr-sec" id="galeri">
        <div className="ab-wrap">
          <div className="glr-meta">
            <p aria-live="polite">
              <b>{shown}</b> foto{filter !== 'semua' && <> di album <b>{albumLabel}</b></>}
            </p>
            <span className="glr-hint"><Icon name="expand" size={14} />Klik foto untuk memperbesar</span>
          </div>
          <GalleryGrid key={filter} list={list} swap={swap} onOpen={openFromGrid} />
        </div>
      </section>

      <Outro />

      {lb && <Lightbox items={lb.items} start={lb.start} origin={lb.origin} onClose={onClose} />}
    </main>
  );
}