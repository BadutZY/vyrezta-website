import { useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import Logo, { VMark } from './Logo';
import { navItems } from '../data/content';
import { ROUTE_PATH, goTo, navigate, prefersReducedMotion, useScrollLock } from '../hooks/hooks';

/* ---------- Loader ---------- */
export function Loader({ onDone }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    const quick = prefersReducedMotion();
    let raf;
    const t0 = performance.now();
    const dur = quick ? 200 : 1500;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      setN(Math.round(100 * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => { setOut(true); setTimeout(onDone, 800); }, 200);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line
  }, []);
  return (
    <div className={`loader ${out ? 'out' : ''}`} role="status" aria-label="Memuat">
      <div className="loader-in">
        <VMark className="loader-mark" />
        <div className="loader-bar"><i style={{ width: `${n}%` }} /></div>
        <div className="loader-row"><span>VYRÉZTA</span><span>{String(n).padStart(3, '0')}</span></div>
      </div>
    </div>
  );
}

/* ---------- Embers (partikel api halus di latar) ---------- */
const EMBERS = Array.from({ length: 22 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, d: 11 + r(2) * 10, dl: -r(3) * 20, s: 3 + r(4) * 5, sw: (r(5) - 0.5) * 80, hue: r(6) > 0.6 ? 'peach' : 'red' };
});
export function Embers() {
  return (
    <div className="embers" aria-hidden="true">
      {EMBERS.map((e, i) => (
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

  const isActive = (n) => (n.children ? n.children.some((c) => c.to === route) : n.to === route);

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
        <a className="nav-brand" href="#/" onClick={go('home')} aria-label="VYRÉZTA – ke beranda">
          <VMark className="nav-mark" />
          <span className="nav-brand-text"><b>VYRÉZTA</b><small>Official Fanbase</small></span>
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
                <div className="dd-panel" role="menu">
                  {n.children.map((c) =>
                    c.soon ? (
                      <span key={c.label} className="dd-item soon" role="menuitem" aria-disabled="true">
                        <b>{c.label}</b><small>{c.desc}</small><em>Segera</em>
                      </span>
                    ) : (
                      <a key={c.label} href={`#${ROUTE_PATH[c.to]}`} role="menuitem" onClick={go(c.to)} className={`dd-item ${route === c.to ? 'on' : ''}`}>
                        <b>{c.label}</b><small>{c.desc}</small>
                        <Icon name="arrow" size={15} className="dd-arrow" />
                      </a>
                    )
                  )}
                </div>
              </div>
            ) : (
              <a key={n.id} href={`#${ROUTE_PATH[n.to]}`} onClick={go(n.to)} className={isActive(n) ? 'active' : ''} aria-current={isActive(n) ? 'page' : undefined}>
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
          <a className={`nav-cta ${route === 'gabung' ? 'active' : ''}`} href={`#${ROUTE_PATH.gabung}`} onClick={go('gabung')} aria-current={route === 'gabung' ? 'page' : undefined}>Gabung</a>
          <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            <i /><i /><i />
          </button>
        </div>
      </header>

      <div className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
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
                    {n.children.map((c) =>
                      c.soon ? (
                        <span key={c.label} className="soon">{c.label}<em>Segera</em></span>
                      ) : (
                        <a key={c.label} href={`#${ROUTE_PATH[c.to]}`} onClick={go(c.to)} className={route === c.to ? 'on' : ''} tabIndex={open && sub === n.id ? 0 : -1}>{c.label}</a>
                      )
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <a key={n.id} href={`#${ROUTE_PATH[n.to]}`} onClick={go(n.to)} style={{ '--i': i }} tabIndex={open ? 0 : -1}>
                <span>{String(i + 1).padStart(2, '0')}</span>{n.label}
              </a>
            )
          )}
          <a href={`#${ROUTE_PATH.gabung}`} onClick={go('gabung')} style={{ '--i': navItems.length }} tabIndex={open ? 0 : -1}>
            <span>{String(navItems.length + 1).padStart(2, '0')}</span>Gabung
          </a>
          <Logo className="drawer-logo" />
        </div>
      </div>
    </>
  );
}

/* ---------- Progress bar + tombol ke atas ---------- */
export function ScrollUi({ progress }) {
  const C = 2 * Math.PI * 22;
  return (
    <>
      <div className="progress" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></div>
      <button className={`totop ${progress > 0.08 ? 'show' : ''}`} onClick={() => goTo('home')} aria-label="Kembali ke atas">
        <svg viewBox="0 0 52 52" className="totop-ring" aria-hidden="true">
          <circle cx="26" cy="26" r="22" />
          <circle cx="26" cy="26" r="22" className="bar" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <Icon name="arrowUp" size={18} />
      </button>
    </>
  );
}
