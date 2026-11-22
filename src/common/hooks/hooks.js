import { useEffect, useRef, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Tambah class "in" saat elemen masuk viewport. */
export function useInView(options = { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return setInView(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line
  }, []);
  return [ref, inView];
}

/**
 * Ganti tema dengan efek lingkaran yang membesar dari tombol tema.
 * Memakai View Transitions API: tampilan lama tetap terlihat di bawah,
 * sementara tema baru "terbuka" membesar dalam bentuk lingkaran ke seluruh halaman.
 * Jika browser tidak mendukung (atau pengguna memilih reduced motion), tema berganti langsung.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');
  const busy = useRef(false);

  const toggle = useCallback((e) => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.setAttribute('data-theme', next);
      setTheme(next);
    };
    try {
      localStorage.setItem('vyrezta-theme', next);
    } catch (err) {}

    if (busy.current) return;
    if (!document.startViewTransition || prefersReducedMotion()) return apply();

    // titik asal = pusat tombol yang diklik (cadangan: pojok kanan atas)
    const el = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget : null;
    const r = el ? el.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : innerWidth - 40;
    const y = r ? r.top + r.height / 2 : 40;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    busy.current = true;
    root.classList.add('theme-switching');
    const vt = document.startViewTransition(() => {
      flushSync(apply);
    });
    vt.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => {});
    vt.finished.finally(() => {
      root.classList.remove('theme-switching');
      busy.current = false;
    });
  }, []);
  return [theme, toggle];
}

/* ============================================================
   Kunci scroll halaman (dipakai semua modal / lightbox / drawer)
   - Halaman di belakang modal DIAM total; saat modal ditutup kembali normal di posisi yang sama.
   - Memakai penghitung: beberapa modal bisa terbuka bergantian/bersamaan tanpa saling menimpa.
   - Kunci dipasang di <html> (bukan <body>) karena html memakai overflow-x: clip,
     sehingga "body { overflow: hidden }" saja tidak menghentikan scroll viewport.
   - Lebar scrollbar dipertahankan (scrollbar-gutter / padding) agar layout tidak bergeser.
   - touchmove di luar area yang bisa di-scroll diblokir (iOS Safari lama).
   ============================================================ */
let lockCount = 0;

function canScrollInside(el) {
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n);
    const oy = cs.overflowY;
    if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return true;
  }
  return false;
}

function blockTouchMove(e) {
  if (e.touches && e.touches.length > 1) return; // pinch-zoom tetap boleh
  if (canScrollInside(e.target)) return;
  if (e.cancelable) e.preventDefault();
}

/** Kunci scroll halaman. Mengembalikan fungsi pelepas (aman dipanggil berkali-kali). */
export function lockScroll() {
  if (typeof document === 'undefined') return () => {};
  const root = document.documentElement;
  if (lockCount++ === 0) {
    const sb = innerWidth - root.clientWidth;
    root.classList.add('scroll-locked');
    const hasGutter = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('scrollbar-gutter: stable');
    if (sb > 0 && !hasGutter) root.style.paddingRight = sb + 'px';
    document.addEventListener('touchmove', blockTouchMove, { passive: false });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--lockCount <= 0) {
      lockCount = 0;
      root.classList.remove('scroll-locked');
      root.style.paddingRight = '';
      document.removeEventListener('touchmove', blockTouchMove);
    }
  };
}

/**
 * Kunci scroll "ringan" untuk modal yang menutupi seluruh layar.
 * Tidak mengubah overflow/padding <html> dan tidak membaca ukuran layout, jadi TIDAK memicu reflow halaman besar
 * saat modal dibuka/ditutup. Scroll di belakang modal diblok lewat wheel / sentuh / tombol keyboard.
 */
let softCount = 0;
const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']);
function softWheel(e) {
  if (e.ctrlKey) return; // pinch / zoom
  if (canScrollInside(e.target)) return;
  if (e.cancelable) e.preventDefault();
}
function softKey(e) {
  if (!SCROLL_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  const tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  if (e.key === ' ' && tag === 'BUTTON') return; // spasi pada tombol = klik
  if (canScrollInside(t)) return;
  e.preventDefault();
}
export function lockScrollSoft() {
  if (typeof document === 'undefined') return () => {};
  if (softCount++ === 0) {
    document.addEventListener('wheel', softWheel, { passive: false });
    document.addEventListener('touchmove', blockTouchMove, { passive: false });
    document.addEventListener('keydown', softKey);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--softCount <= 0) {
      softCount = 0;
      document.removeEventListener('wheel', softWheel);
      document.removeEventListener('touchmove', blockTouchMove);
      document.removeEventListener('keydown', softKey);
    }
  };
}

/** Hook: versi ringan dari useScrollLock (lihat lockScrollSoft). */
export function useScrollLockSoft(active) {
  useEffect(() => {
    if (!active) return undefined;
    return lockScrollSoft();
  }, [active]);
}

/** Hook: kunci scroll selama `active` bernilai true. */
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return;
    return lockScroll();
  }, [active]);
}

/**
 * Menahan elemen tetap terpasang selama animasi keluar (tutup) berlangsung.
 * Mengembalikan [tampil, menutup]:
 *   tampil  = true selama modal terbuka DAN selama animasi tutup berjalan
 *   menutup = true hanya selama animasi tutup (pasang class "closing" di sini)
 * Bila pengguna memilih reduced motion, elemen dilepas langsung tanpa animasi.
 */
export function usePresence(active, ms = 320) {
  const [mounted, setMounted] = useState(active);
  useEffect(() => {
    if (active) { setMounted(true); return; }
    if (!mounted) return;
    if (prefersReducedMotion()) { setMounted(false); return; }
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [active]);
  return [active || mounted, !active && mounted];
}

/**
 * Progres scroll 0..1. (Tidak dipakai App lagi: setState di setiap frame scroll membuat SELURUH halaman
 * dirender ulang puluhan kali per detik dan terasa patah-patah di HP. Gunakan useScrolled / ScrollUi.)
 */
export function useScrollProgress() {
  const [p, setP] = useState(0);
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        setP(max > 0 ? scrollY / max : 0);
        setY(scrollY);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => {
      removeEventListener('scroll', on);
      removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return [p, y];
}

/**
 * true saat halaman sudah di-scroll melewati `threshold` px.
 * State HANYA berubah saat melewati ambang (bukan di setiap frame), jadi scroll tidak memicu render ulang.
 */
export function useScrolled(threshold = 30) {
  const [scrolled, setScrolled] = useState(() => typeof scrollY !== 'undefined' && scrollY > threshold);
  useEffect(() => {
    let raf = 0;
    let cur = scrollY > threshold;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const v = scrollY > threshold;
        if (v !== cur) { cur = v; setScrolled(v); }
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [threshold]);
  return scrolled;
}

/** Section yang sedang aktif (scrollspy). */
export function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const on = () => {
      const line = innerHeight * 0.35;
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      setActive(cur);
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
    // eslint-disable-next-line
  }, []);
  return active;
}

export function useCountUp(target, run, duration = 1600) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) return setV(target);
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      setV(Math.round(target * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target, duration]);
  return v;
}

/** Drag-to-scroll untuk carousel horizontal. */
export function useDragScroll() {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);
  const state = useRef({ down: false, x: 0, left: 0, moved: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Pengukuran awal TIDAK dilakukan sinkron saat mount (memaksa reflow, audit "Ubah posisi/geometri yang dipaksa").
    // ResizeObserver memanggil upd() sekali setelah layout selesai, dan lagi saat ukuran carousel berubah.
    let raf = 0;
    const upd = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(upd); };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(upd) : null;
    if (ro) ro.observe(el);
    else addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      if (ro) ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    // Mode geser BARU aktif setelah mouse benar-benar bergeser (lihat onPointerMove).
    // Kalau langsung diaktifkan di sini, anak elemen (link/tombol) kehilangan pointer-events
    // sehingga klik biasa tidak pernah sampai ke link.
    state.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const s = state.current;
    if (!s.down) return;
    const dx = e.clientX - s.x;
    if (!s.moved && Math.abs(dx) > 6) {
      s.moved = true;
      ref.current.classList.add('dragging');
    }
    if (s.moved) ref.current.scrollLeft = s.left - dx;
  };
  const end = () => {
    state.current.down = false;
    ref.current?.classList.remove('dragging');
  };
  const onClickCapture = (e) => {
    if (state.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      state.current.moved = false;
    }
  };
  const scrollBy = (dir) => {
    const el = ref.current;
    el?.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.6), behavior: 'smooth' });
  };

  return {
    ref,
    progress,
    scrollBy,
    // onDragStart: cegah drag bawaan browser pada <a>/<img> yang mengacaukan geser & klik
    bind: { onPointerDown, onPointerMove, onPointerUp: end, onPointerLeave: end, onClickCapture, onDragStart: (e) => e.preventDefault() },
  };
}

export function goTo(id, instant = false) {
  const behavior = instant || prefersReducedMotion() ? 'auto' : 'smooth';
  const el = document.getElementById(id);
  if (!el) {
    if (id === 'home') scrollTo({ top: 0, behavior });
    return;
  }
  const top = el.getBoundingClientRect().top + scrollY - (id === 'home' ? 0 : 70);
  scrollTo({ top, behavior });
}

/** Section tujuan yang menunggu halaman baru tampil (dipakai transisi antar-halaman). */
let pendingSection = null;
export function takePendingSection() {
  const s = pendingSection;
  pendingSection = null;
  return s;
}

/* ============================================================
   Router berbasis History API (URL bersih, tanpa tanda #)
   '/'                  -> Home
   '/about/kimmy'       -> About Kimmy
   '/about/vyrezta'     -> About VYRÉZTA
   '/project/pinnacle'  -> #P1nn4clePursuit
   '/project/saisho'    -> #SaishoNoRamune
   '/project/vishalarasa' -> #Vishalarasa
   '/project/aurora'    -> #Aurora100kmAway
   '/project/nalura'    -> #NaluraXVI
   '/gallery'           -> Gallery
   '/jadwal'            -> Jadwal Kimmy (detail show: '/jadwal/<id>')
   '/streaming'         -> Streaming (IDN Live & Showroom)
   '/news'              -> News JKT48 (daftar berita)
   '/news/<id>'         -> Detail berita
   '/gabung'            -> Gabung (VYRÉZTA News)
   '/merchandise/feed-me' -> Merchandise · Feed Me
   '/merchandise/stay-alive' -> Merchandise · Stay Alive
   '/merchandise/birthday-t-shirt' -> Merchandise · Kimmy Birthday T-Shirt

   Hosting harus mengembalikan index.html untuk semua path ini (lihat `rewrites` di vercel.json).
   ============================================================ */
export const ROUTE_PATH = { home: '/', 'about-kimmy': '/about/kimmy', 'about-vyrezta': '/about/vyrezta', 'project-pinnacle': '/project/pinnacle', 'project-saisho': '/project/saisho', 'project-vishalarasa': '/project/vishalarasa', 'project-aurora': '/project/aurora', 'project-nalura': '/project/nalura', gallery: '/gallery', jadwal: '/jadwal', streaming: '/streaming', news: '/news', 'news-detail': '/news', gabung: '/gabung', 'merch-feedme': '/merchandise/feed-me', 'merch-stayalive': '/merchandise/stay-alive', 'merch-birthday': '/merchandise/birthday-t-shirt' };

/* Event kustom: pushState tidak memicu event apa pun, jadi kita kirim sendiri. */
const NAV_EVENT = 'vy:navigate';

/* Tautan lama berbentuk "#/about/kimmy" (yang mungkin sudah dibagikan orang) diubah diam-diam
   menjadi "/about/kimmy" sebelum aplikasi dirender, supaya tidak ada link lama yang rusak. */
if (typeof location !== 'undefined' && location.hash.startsWith('#/')) {
  history.replaceState(null, '', location.hash.slice(1));
}

/** Path saat ini tanpa garis miring penutup ("/about/kimmy/" -> "/about/kimmy"). */
export function currentPath() {
  if (typeof location === 'undefined') return '/';
  return location.pathname.replace(/\/+$/, '') || '/';
}

/** Cocokkan sebuah path dengan nama route. Mengembalikan null bila path bukan halaman website. */
export function matchRoute(path) {
  const p = String(path || '/').replace(/\/+$/, '') || '/';
  const is = (base) => p === base || p.startsWith(base + '/');
  if (p === '/') return 'home';
  if (is('/about/kimmy')) return 'about-kimmy';
  if (is('/about/vyrezta')) return 'about-vyrezta';
  if (is('/project/pinnacle')) return 'project-pinnacle';
  if (is('/project/saisho')) return 'project-saisho';
  if (is('/project/vishalarasa')) return 'project-vishalarasa';
  if (is('/project/aurora')) return 'project-aurora';
  if (is('/project/nalura')) return 'project-nalura';
  if (is('/gallery')) return 'gallery';
  if (is('/jadwal')) return 'jadwal';
  if (is('/streaming')) return 'streaming';
  if (/^\/news\/[^/?#]+/.test(p)) return 'news-detail';
  if (is('/news')) return 'news';
  if (is('/gabung')) return 'gabung';
  if (is('/merchandise/feed-me')) return 'merch-feedme';
  if (is('/merchandise/stay-alive')) return 'merch-stayalive';
  if (is('/merchandise/birthday-t-shirt')) return 'merch-birthday';
  return null;
}

export function getRoute() {
  return matchRoute(currentPath()) || 'home';
}

/** Pindah URL tanpa memuat ulang halaman (menambah riwayat browser). */
export function pushUrl(url) {
  history.pushState(null, '', url);
  dispatchEvent(new Event(NAV_EVENT));
}

/** Ganti URL saat ini tanpa menambah riwayat browser. */
export function replaceUrl(url) {
  history.replaceState(null, '', url);
  dispatchEvent(new Event(NAV_EVENT));
}

/** Pasang listener untuk perubahan URL (tombol Back/Forward dan pushUrl). Mengembalikan fungsi pelepas. */
export function onUrlChange(fn) {
  addEventListener('popstate', fn);
  addEventListener(NAV_EVENT, fn);
  return () => {
    removeEventListener('popstate', fn);
    removeEventListener(NAV_EVENT, fn);
  };
}

export function useRoute() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => onUrlChange(() => setRoute(getRoute())), []);
  return route;
}

/** Pindah halaman. `section` (opsional) = id section Home yang ingin langsung dituju. */
export function navigate(route, section) {
  const path = ROUTE_PATH[route] || '/';
  if (getRoute() === route) {
    if (section) goTo(section);
    else scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  pendingSection = section || null;
  pushUrl(path);
}

/**
 * Cegat klik pada tautan internal biasa (<a href="/news/123">) agar berpindah halaman tanpa reload.
 * Tautan yang sudah menangani kliknya sendiri (preventDefault), tautan eksternal, tautan buka-tab-baru
 * (Ctrl/Cmd/Shift/klik tengah), unduhan, dan path non-halaman (mis. /api/...) dibiarkan apa adanya.
 */
export function installLinkInterceptor() {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href');
    if (!raw || raw.startsWith('#')) return;
    let u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || !matchRoute(u.pathname)) return;
    e.preventDefault();
    const next = u.pathname + u.search;
    if (next === location.pathname + location.search) {
      scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    pushUrl(next);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}