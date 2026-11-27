import { useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import Logo, { VMark } from './Logo';
import { navItems } from '../data/content';
import { ROUTE_PATH, goTo, navigate, prefersReducedMotion, useScrollLock } from '../hooks/hooks';

/* ---------- Loader ---------- */
/* Loader sengaja singkat: selama loader tampil, konten beranda belum terlihat, dan itu langsung menambah
   waktu LCP / Speed Index di PageSpeed. HP: ±0,35 dtk isi + 0,4 dtk buka (dulu 1,2 + 0,8 dtk). */
const isSmallScreen = () => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 1100px)').matches;
export function Loader({ onDone }) {
  const [n, setN] = useState(1);
  const [out, setOut] = useState(false);
  const small = useRef(isSmallScreen()).current;
  const closeMs = small ? 400 : 800;
  useEffect(() => {
    const quick = prefersReducedMotion();
    let raf;
    const t0 = performance.now();
    const dur = quick ? 200 : small ? 350 : 900;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // mulus: awal & akhir sedikit melambat
      setN(Math.min(100, Math.max(1, Math.round(100 * e))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => { setOut(true); setTimeout(onDone, closeMs); }, small ? 0 : 80);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line
  }, []);
  return (
    <div className={`loader ${out ? 'out' : ''}`} style={small ? { transitionDuration: `${closeMs}ms` } : undefined} role="progressbar" aria-label="Memuat" aria-valuemin={1} aria-valuemax={100} aria-valuenow={n}>
      <div className="loader-in">
        <VMark className="loader-mark" />
        <div className="loader-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
        <div className="loader-row"><span>VYRÉZTA</span><span className="loader-pct">{n}%</span></div>
      </div>
    </div>
  );
}

/* ---------- Embers (partikel api halus di latar) ---------- */
const EMBERS = Array.from({ length: 14 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 11 + r(2) * 10, dl: -r(3) * 20, s: 3 + r(4) * 5, sw: (r(5) - 0.5) * 80, hue: r(6) > 0.6 ? 'peach' : 'red' };
});
export function Embers() {
  // HP: 6 partikel saja (dulu 14) -> lebih sedikit animasi yang berjalan terus-menerus
  const list = useRef(isSmallScreen() ? EMBERS.slice(0, 6) : EMBERS).current;
  return (
    <div className="embers" aria-hidden="true">
      {list.map((e, i) => (
        <span key={i} className={`ember ${e.hue}`} style={{ '--x': `${e.x}%`, '--d': `${e.d}s`, '--dl': `${e.dl}s`, '--s': `${e.s}px`, '--sway': `${e.sw}px` }} />
      ))}
    </div>
  );
}

/* ---------- Navbar ---------- */
export function Navbar({ theme, onTheme, scrolled, route }) {
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(null); // id dropdown desktop yang terbuka
  const [sub, setSub] = useState(null); // id accordion yang terbuka di drawer
  const navRef = useRef(null);
  const burgerRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  const on = (c) => c.to === route || (c.also && c.also.includes(route)); // `also` = halaman turunan (mis. detail berita)
  const isActive = (n) => (n.children ? n.children.some(on) : n.to === route);

  /* Satu baris item di dropdown desktop */
  const renderItem = (c) =>
    c.soon ? (
      <span key={c.label} className="dd-item soon" role="menuitem" aria-disabled="true">
        <b>{c.label}</b><small>{c.desc}</small><em>Segera</em>
      </span>
    ) : (
      <a key={c.label} href={ROUTE_PATH[c.to]} role="menuitem" onClick={go(c.to)} className={`dd-item ${on(c) ? 'on' : ''}`}>
        <b>{c.label}</b><small>{c.desc}</small>
        <Icon name="arrow" size={15} className="dd-arrow" />
      </a>
    );

  useScrollLock(open);

  useEffect(() => {
    const esc = (e) => {
      if (e.key === 'Escape') { setOpen(false); setDd(null); }
    };
    const outside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setDd(null);
    };
    addEventListener('keydown', esc);
    addEventListener('pointerdown', outside);
    return () => {
      removeEventListener('keydown', esc);
      removeEventListener('pointerdown', outside);
    };
  }, [open]);

  // fokus: pindah ke tombol X saat menu terbuka, kembali ke hamburger saat ditutup
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const t = setTimeout(() => closeRef.current && closeRef.current.focus({ preventScroll: true }), 420);
      return () => clearTimeout(t);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      setSub(null);
      burgerRef.current && burgerRef.current.focus({ preventScroll: true });
    }
  }, [open]);

  // tutup menu mobile otomatis jika layar melebar ke ukuran desktop
  useEffect(() => {
    const mq = matchMedia('(min-width: 1081px)');
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // tutup semua menu saat pindah halaman
  useEffect(() => { setOpen(false); setDd(null); }, [route]);

  const go = (to, section) => (e) => {
    e.preventDefault();
    setOpen(false);
    setDd(null);
    setTimeout(() => navigate(to, section), open ? 250 : 0);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`} ref={navRef}>
        <a className="nav-brand" href="/" onClick={go('home')} aria-label="VYRÉZTA – ke beranda">
          <VMark className="nav-mark" />
          <span className="nav-brand-text"><b>VYRÉZTA</b><small>Fanbase</small></span>
        </a>

        <nav className="nav-links" aria-label="Navigasi utama">
          {navItems.map((n) =>
            n.children ? (
              <div
                key={n.id}
                className={`nav-dd ${dd === n.id ? 'open' : ''}`}
                onMouseEnter={() => matchMedia('(hover: hover)').matches && setDd(n.id)}
                onMouseLeave={() => matchMedia('(hover: hover)').matches && setDd(null)}
              >
                <button
                  className={`nav-trigger ${isActive(n) ? 'active' : ''}`}
                  aria-haspopup="true"
                  aria-expanded={dd === n.id}
                  onClick={() => setDd(dd === n.id ? null : n.id)}
                >
                  {n.label}
                  <Icon name="chevronDown" size={13} stroke={3} className="nav-caret" />
                  <VMark className="nav-dot" mono />
                </button>
                <div className={`dd-panel ${n.groups ? 'has-groups' : ''}`} role="menu">
                  {n.groups ? (
                    /* Menu berkelompok (mis. Merchandise): tiap kelompok punya judul, tanda, dan keterangan sendiri */
                    n.groups.map((g) => (
                      <div key={g.id} className={`dd-group g-${g.id}`}>
                        <div className="dd-group-head">
                          <span className="dd-group-title">{g.label}</span>
                          {g.tag && <em className="dd-group-tag">{g.tag}</em>}
                        </div>
                        {g.note && <p className="dd-group-note">{g.note}</p>}
                        {n.children.filter((c) => c.group === g.id).map(renderItem)}
                      </div>
                    ))
                  ) : (
                    n.children.map(renderItem)
                  )}
                </div>
              </div>
            ) : (
              <a key={n.id} href={ROUTE_PATH[n.to]} onClick={go(n.to)} className={isActive(n) ? 'active' : ''} aria-current={isActive(n) ? 'page' : undefined}>
                {n.label}
                <VMark className="nav-dot" mono />
              </a>
            )
          )}
        </nav>

        <div className="nav-actions">
          <button className="icon-btn" onClick={onTheme} aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}>
            <Icon key={theme} name={theme === 'light' ? 'moon' : 'sun'} size={18} className="theme-ic" />
          </button>
          <a className={`nav-cta ${route === 'gabung' ? 'active' : ''}`} href={ROUTE_PATH.gabung} onClick={go('gabung')} aria-current={route === 'gabung' ? 'page' : undefined}>Join</a>
          <button ref={burgerRef} className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Buka menu">
            <u className="burger-ring" aria-hidden="true" />
            <i /><i /><i />
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} role="dialog" aria-modal="true" aria-label="Menu navigasi">
        <div className="drawer-top">
          <div className="drawer-brand" aria-hidden="true">
            <VMark className="nav-mark" />
            <span><b>VYRÉZTA</b><small>Fanbase</small></span>
          </div>
          <button ref={closeRef} className="drawer-close" onClick={() => setOpen(false)} aria-label="Tutup menu" tabIndex={open ? 0 : -1}>
            <u className="drawer-close-ring" aria-hidden="true" />
            <i /><i />
          </button>
        </div>
        <div className="drawer-in">
          {navItems.map((n, i) =>
            n.children ? (
              <div key={n.id} className={`drawer-group ${sub === n.id ? 'open' : ''}`} style={{ '--i': i }}>
                <button className="drawer-parent" onClick={() => setSub(sub === n.id ? null : n.id)} aria-expanded={sub === n.id} tabIndex={open ? 0 : -1}>
                  <span>{String(i + 1).padStart(2, '0')}</span>{n.label}
                  <Icon name="plus" size={26} stroke={2.5} className="drawer-plus" />
                </button>
                <div className="drawer-sub">
                  <div>
                    {(n.groups || [{ id: '', label: '', note: '' }]).map((g) => (
                      <div key={g.id} className="drawer-subgroup">
                        {g.label && <p className="drawer-sub-title">{g.label}{g.tag && <em>{g.tag}</em>}</p>}
                        {g.note && <p className="drawer-sub-note">{g.note}</p>}
                        {n.children.filter((c) => !n.groups || c.group === g.id).map((c) =>
                          c.soon ? (
                            <span key={c.label} className="soon">{c.label}<em>Segera</em></span>
                          ) : (
                            <a key={c.label} href={ROUTE_PATH[c.to]} onClick={go(c.to)} className={on(c) ? 'on' : ''} tabIndex={open && sub === n.id ? 0 : -1}>{c.label}</a>
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a key={n.id} href={ROUTE_PATH[n.to]} onClick={go(n.to)} style={{ '--i': i }} tabIndex={open ? 0 : -1}>
                <span>{String(i + 1).padStart(2, '0')}</span>{n.label}
              </a>
            )
          )}
          <a href={ROUTE_PATH.gabung} onClick={go('gabung')} style={{ '--i': navItems.length }} tabIndex={open ? 0 : -1}>
            <span>{String(navItems.length + 1).padStart(2, '0')}</span>Gabung
          </a>
          <Logo className="drawer-logo" />
        </div>
      </div>
    </>
  );
}

/* ---------- Progress bar + tombol ke atas ---------- */
export function ScrollUi() {
  const C = 2 * Math.PI * 22;
  const barRef = useRef(null);
  const ringRef = useRef(null);
  const [show, setShow] = useState(false);

  // Progres di-update langsung ke DOM (tanpa setState per frame) agar scroll tidak memicu render ulang halaman.
  useEffect(() => {
    let raf = 0;
    let max = 0;
    let shown = false;
    const root = document.documentElement;
    const measure = () => { max = Math.max(0, root.scrollHeight - innerHeight); };
    const paint = () => {
      raf = 0;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (ringRef.current) ringRef.current.setAttribute('stroke-dashoffset', (C * (1 - p)).toFixed(2));
      const s = p > 0.08;
      if (s !== shown) { shown = s; setShow(s); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onSize = () => { measure(); onScroll(); };
    // Tidak ada measure()/paint() sinkron saat mount (memaksa reflow). ResizeObserver di bawah langsung
    // memanggil onSize() sekali setelah layout selesai, jadi ukuran awal tetap terisi.
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onSize);
    // tinggi halaman berubah (ganti halaman, gambar/konten selesai dimuat) -> ukur ulang tanpa memaksa layout saat scroll
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onSize) : null;
    ro?.observe(document.body);
    if (!ro) requestAnimationFrame(onSize);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onSize);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [C]);

  return (
    <>
      <div className="progress" aria-hidden="true"><i ref={barRef} style={{ transform: 'scaleX(0)' }} /></div>
      <button className={`totop ${show ? 'show' : ''}`} onClick={() => goTo('home')} aria-label="Kembali ke atas">
        <svg viewBox="0 0 52 52" className="totop-ring" aria-hidden="true">
          <circle cx="26" cy="26" r="22" />
          <circle ref={ringRef} cx="26" cy="26" r="22" className="bar" strokeDasharray={C} strokeDashoffset={C} />
        </svg>
        <Icon name="arrowUp" size={18} />
      </button>
    </>
  );
}