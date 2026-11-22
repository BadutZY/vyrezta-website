import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Embers, Loader, Navbar, ScrollUi } from './common/components/Chrome';
import { CrossMarquee, Marquee } from './common/components/Common';
import Hero from './pages/home/Hero';
import { Explore, Info, Journey, Moments } from './pages/home/Sections';
import { Footer, Videos } from './pages/home/Sections2';
import { marquees } from './common/data/content';
import { goTo, installLinkInterceptor, prefersReducedMotion, takePendingSection, useRoute, useScrolled, useTheme } from './common/hooks/hooks';
import { VMark } from './common/components/Logo';
import Icon from './common/components/Icons';

/* CSS halaman lain (src/common/styles/pages.js) dimuat bersama kode halamannya, bukan di beranda (hemat ±290 KB CSS di HP). */
const loadPageStyles = () => import('./common/styles/pages.js');
const withStyles = (load) => () => Promise.all([loadPageStyles(), load()]).then(([, mod]) => mod);

/* Halaman Jadwal + kalender beranda (Schedule.jsx ±80 KB JS dan schedule.css ±30 KB) tidak ikut bundel utama lagi. */
const loadSchedule = () => Promise.all([import('./pages/schedule/schedule/css/schedule.css'), import('./pages/schedule/schedule/Schedule')]).then(([, mod]) => mod);
const CalendarSection = lazy(() => loadSchedule().then((mod) => ({ default: mod.CalendarSection })));
const isSmall = () => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 1100px)').matches;

/* Kalender di beranda baru dimuat (kode + data /api/jadwal) saat section-nya mendekati layar.
   Penampung ber-id "kalender" tetap ada supaya tautan #kalender tetap bisa menggulir ke sini. */
function HomeCalendar() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (on) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);
  const holder = <section id="kalender" className="sec" ref={on ? undefined : ref} style={{ minHeight: 720 }} aria-hidden="true" />;
  if (!on) return holder;
  return <Suspense fallback={holder}><CalendarSection /></Suspense>;
}

/* Widget chat (±24 KB JS + 23 KB CSS) tidak dibutuhkan untuk tampilan awal: dimuat belakangan, saat browser senggang. */
const ChatWidget = lazy(() => Promise.all([import('./common/chat/chat.css'), import('./common/chat/ChatWidget')]).then(([, mod]) => mod));

/* Halaman selain beranda & Jadwal dimuat terpisah (code splitting): pengunjung beranda tidak perlu mengunduh kode halaman lain.
   Kode halaman diunduh lebih awal saat tautan diklik (selama tirai transisi menutup) dan di waktu senggang setelah beranda tampil. */
const PAGES = {
  'about-kimmy': withStyles(() => import('./pages/about/kimmy/AboutKimmy')),
  'about-vyrezta': withStyles(() => import('./pages/about/vyrezta/AboutVyrezta')),
  'project-pinnacle': withStyles(() => import('./pages/project/pinnacle/ProjectPinnacle')),
  'project-saisho': withStyles(() => import('./pages/project/saisho/ProjectSaisho')),
  'project-vishalarasa': withStyles(() => import('./pages/project/vishalarasa/ProjectVishalarasa')),
  'project-aurora': withStyles(() => import('./pages/project/aurora/ProjectAurora')),
  'project-nalura': withStyles(() => import('./pages/project/nalura/ProjectNalura')),
  'gallery': withStyles(() => import('./pages/gallery/Gallery')),
  'streaming': withStyles(() => import('./pages/schedule/streaming/Streaming')),
  'news': withStyles(() => import('./pages/schedule/news/News')),
  'news-detail': withStyles(() => import('./pages/schedule/news/pages/NewsDetail')),
  'jadwal': withStyles(loadSchedule),
  'gabung': withStyles(() => import('./pages/join/Join')),
  'merch-feedme': withStyles(() => import('./pages/merchandise/feed-me/MerchFeedMe')),
  'merch-stayalive': withStyles(() => import('./pages/merchandise/stay-alive/StayAlive')),
  'merch-birthday': withStyles(() => import('./pages/merchandise/birthday/MerchBirthday')),
};
const AboutKimmy = lazy(PAGES['about-kimmy']);
const AboutVyrezta = lazy(PAGES['about-vyrezta']);
const ProjectPinnacle = lazy(PAGES['project-pinnacle']);
const ProjectSaisho = lazy(PAGES['project-saisho']);
const ProjectVishalarasa = lazy(PAGES['project-vishalarasa']);
const ProjectAurora = lazy(PAGES['project-aurora']);
const ProjectNalura = lazy(PAGES['project-nalura']);
const Gallery = lazy(PAGES['gallery']);
const Streaming = lazy(PAGES['streaming']);
const News = lazy(PAGES['news']);
const NewsDetail = lazy(PAGES['news-detail']);
const Join = lazy(PAGES['gabung']);
const Jadwal = lazy(PAGES['jadwal']);
const MerchFeedMe = lazy(PAGES['merch-feedme']);
const StayAlive = lazy(PAGES['merch-stayalive']);
const MerchBirthday = lazy(PAGES['merch-birthday']);

const ROUTE_LABEL = { home: 'Beranda', 'about-kimmy': 'About Kimmy', 'about-vyrezta': 'About VYRÉZTA', 'project-pinnacle': '#P1nn4clePursuit', 'project-saisho': '#SaishoNoRamune', 'project-vishalarasa': '#Vishalarasa', 'project-aurora': '#Aurora100kmAway', 'project-nalura': '#NaluraXVI', gallery: 'Gallery', jadwal: 'Jadwal Kimmy', streaming: 'Streaming', news: 'News', 'news-detail': 'Detail Berita', gabung: 'Gabung', 'merch-feedme': 'Feed Me', 'merch-stayalive': 'Stay Alive', 'merch-birthday': 'Birthday T-Shirt' };
const ROUTE_TITLE = { home: 'VYRÉZTA - Fanbase Website', 'about-kimmy': 'VYRÉZTA - About Kimmy ', 'about-vyrezta': 'VYRÉZTA - About VYRÉZTA', 'project-pinnacle': 'VYRÉZTA - Pinnacle Pursuit', 'project-saisho': 'VYRÉZTA - Saisho No Ramune', 'project-vishalarasa': 'VYRÉZTA - Vishalarasa', 'project-aurora': 'VYRÉZTA - Aurora a Hundred Kilometer Away', 'project-nalura': 'VYRÉZTA - Nalura XVI', gallery: 'VYRÉZTA - Gallery', jadwal: 'VYRÉZTA - Jadwal Kimmy', streaming: 'VYRÉZTA - Live Streaming', news: 'VYRÉZTA - News JKT48', 'news-detail': 'VYRÉZTA - Detail Berita', gabung: 'VYRÉZTA - Gabung ', 'merch-feedme': 'VYRÉZTA - Feed Me', 'merch-stayalive': 'VYRÉZTA - Stay Alive', 'merch-birthday': 'VYRÉZTA - Kimmy Birthday T-Shirt' };
const SLATS = [0, 1, 2, 3, 4];
const T_SWAP = 760; // halaman diganti saat layar tertutup penuh
const T_OPEN = 900; // lama animasi membuka sebelum overlay disembunyikan

export default function App() {
  // HP / tablet: tanpa loader, beranda langsung tampil (loader menambah waktu LCP di PageSpeed mobile). Desktop tetap memakai loader.
  const [ready, setReady] = useState(() => isSmall());
  const [chatOn, setChatOn] = useState(false); // widget chat dimuat belakangan (lihat ChatWidget di atas)
  const [theme, toggleTheme] = useTheme();
  const scrolled = useScrolled(30);
  const [toast, setToast] = useState('');
  const route = useRoute();

  // transisi antar-halaman: `shown` = halaman yang benar-benar dirender
  const [shown, setShown] = useState(route);
  const [phase, setPhase] = useState('idle'); // idle | in | out
  const [label, setLabel] = useState(route);
  const prevRoute = useRef(route);
  const timers = useRef([]);
  const runId = useRef(0);

  useEffect(() => {
    if (prevRoute.current === route) return;
    prevRoute.current = route;
    if (PAGES[route]) PAGES[route]().catch(() => {}); // mulai unduh kode halaman selagi tirai menutup
    const root = document.documentElement;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    runId.current++;
    if (prefersReducedMotion()) {
      root.classList.remove('pt-hold');
      setShown(route);
      setPhase('idle');
      return;
    }
    const at = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const token = ++runId.current;
    const alive = () => runId.current === token;
    setLabel(route);
    setPhase('in');

    // 1) saat layar tertutup penuh: ganti halaman
    at(() => {
      root.classList.add('pt-hold');
      setShown(route);

      // 2) tunggu halaman baru benar-benar selesai dirender & digambar (halaman berat seperti
      //    About Kimmy butuh waktu), baru tirai dibuka agar animasi buka berjalan mulus.
      const open = () => {
        if (!alive()) return;
        setPhase('out');
        root.classList.remove('pt-hold');
        at(() => alive() && setPhase('idle'), T_OPEN);
      };
      const settle = () => {
        if (!alive()) return;
        const idle = window.requestIdleCallback
          ? (cb) => requestIdleCallback(cb, { timeout: 450 })
          : (cb) => setTimeout(cb, 120);
        idle(() => requestAnimationFrame(() => requestAnimationFrame(open)));
      };
      requestAnimationFrame(() => requestAnimationFrame(settle));
    }, T_SWAP);
  }, [route]);

  // Widget chat: dipasang setelah beranda tampil. Desktop: saat browser senggang.
  // HP: menunggu sentuhan/scroll pertama (atau 10 dtk) supaya tidak berebut bandwidth dengan pemuatan awal.
  useEffect(() => {
    if (!ready) return undefined;
    let id = 0;
    const run = () => setChatOn(true);
    if (isSmall()) {
      const evs = ['pointerdown', 'scroll', 'keydown'];
      const stop = () => { evs.forEach((e) => removeEventListener(e, fire)); clearTimeout(id); };
      const fire = () => { stop(); run(); };
      evs.forEach((e) => addEventListener(e, fire, { passive: true, once: true }));
      id = setTimeout(fire, 10000);
      return stop;
    }
    if (window.requestIdleCallback) id = requestIdleCallback(run, { timeout: 3000 });
    else id = setTimeout(run, 1500);
    return () => { if (window.cancelIdleCallback && window.requestIdleCallback) cancelIdleCallback(id); else clearTimeout(id); };
  }, [ready]);

  // setelah beranda tampil dan browser senggang, siapkan kode halaman lain di latar belakang (navigasi jadi instan).
  // Dilewati bila pengunjung memakai Penghemat Data / koneksi 2G-3G; di layar kecil ditunda lebih lama supaya tidak
  // berebut bandwidth dengan pemuatan beranda (pengukuran PageSpeed mobile).
  useEffect(() => {
    if (!ready) return undefined;
    const conn = navigator.connection || {};
    if (conn.saveData || /(^|-)[23]g$/.test(conn.effectiveType || '')) return undefined;
    const small = matchMedia('(max-width: 1100px)').matches;
    let t2 = 0;
    const t1 = setTimeout(() => {
      const run = () => Object.values(PAGES).forEach((load) => load().catch(() => {}));
      if (window.requestIdleCallback) t2 = requestIdleCallback(run, { timeout: 4000 });
      else t2 = setTimeout(run, 1000);
    }, small ? 15000 : 6000);
    return () => { clearTimeout(t1); if (window.cancelIdleCallback) cancelIdleCallback(t2); };
  }, [ready]);

  // tautan internal biasa (<a href="/news/123">) berpindah halaman tanpa reload
  useEffect(() => installLinkInterceptor(), []);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    document.documentElement.classList.remove('pt-hold');
  }, []);

  // judul tab + posisi scroll setiap halaman baru tampil (terjadi saat layar tertutup)
  useEffect(() => {
    document.title = ROUTE_TITLE[shown] || ROUTE_TITLE.home;
    const sec = takePendingSection();
    if (sec) goTo(sec, true);
    else scrollTo({ top: 0, behavior: 'auto' });
  }, [shown]);

  const showToast = useCallback((m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3800);
  }, []);

  return (
    <>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <Embers />
      <Navbar theme={theme} onTheme={toggleTheme} scrolled={scrolled} route={route} />
      <ScrollUi />

      <Suspense fallback={null}>
      {shown === 'about-kimmy' ? (
        <AboutKimmy />
      ) : shown === 'about-vyrezta' ? (
        <AboutVyrezta />
      ) : shown === 'project-pinnacle' ? (
        <ProjectPinnacle />
      ) : shown === 'project-saisho' ? (
        <ProjectSaisho />
      ) : shown === 'project-vishalarasa' ? (
        <ProjectVishalarasa />
      ) : shown === 'project-aurora' ? (
        <ProjectAurora />
      ) : shown === 'project-nalura' ? (
        <ProjectNalura />
      ) : shown === 'gallery' ? (
        <Gallery />
      ) : shown === 'jadwal' ? (
        <Jadwal />
      ) : shown === 'streaming' ? (
        <Streaming />
      ) : shown === 'news' ? (
        <News />
      ) : shown === 'news-detail' ? (
        <NewsDetail />
      ) : shown === 'gabung' ? (
        <Join />
      ) : shown === 'merch-feedme' ? (
        <MerchFeedMe />
      ) : shown === 'merch-stayalive' ? (
        <StayAlive />
      ) : shown === 'merch-birthday' ? (
        <MerchBirthday />
      ) : (
        <main>
          <Hero ready={ready} />
          <Marquee items={marquees.hero} variant="red" tilt={-1.2} />
          <Info />
          <CrossMarquee {...marquees.explore} />
          <Explore />
          <Moments />
          <Journey />
          <HomeCalendar />
          <CrossMarquee {...marquees.video} />
          <Videos />
        </main>
      )}
      </Suspense>

      <Footer />
      {chatOn && (
        <Suspense fallback={null}>
          <ChatWidget ready={ready} />
        </Suspense>
      )}

      <div className={`pt ${phase}`} aria-hidden="true">
        <div className="pt-layer a">{SLATS.map((i) => <i key={i} style={{ '--i': i }} />)}</div>
        <div className="pt-layer b">{SLATS.map((i) => <i key={i} style={{ '--i': i }} />)}</div>
        <div className="pt-center">
          <VMark className="pt-mark" />
          <small>Menuju</small>
          <b>{ROUTE_LABEL[label] || ''}</b>
          <span className="pt-bar" />
        </div>
      </div>
    </>
  );
}