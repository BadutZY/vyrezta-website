import { useCallback, useEffect, useRef, useState } from 'react';
import { Embers, Loader, Navbar, ScrollUi } from './components/Chrome';
import { CrossMarquee, Marquee } from './components/Common';
import Hero from './components/Hero';
import { Explore, Info, Journey, Moments } from './components/Sections';
import { Calendar, Footer, Videos } from './components/Sections2';
import ChatWidget from './components/ChatWidget';
import { marquees } from './data/content';
import { goTo, installLinkInterceptor, prefersReducedMotion, takePendingSection, useRoute, useScrolled, useTheme } from './hooks/hooks';
import { VMark } from './components/Logo';
import AboutKimmy from './components/AboutKimmy';
import AboutVyrezta from './components/AboutVyrezta';
import ProjectPinnacle from './components/ProjectPinnacle';
import ProjectSaisho from './components/ProjectSaisho';
import ProjectVishalarasa from './components/ProjectVishalarasa';
import ProjectAurora from './components/ProjectAurora';
import ProjectNalura from './components/ProjectNalura';
import Gallery from './components/Gallery';
import Jadwal from './components/Schedule';
import Streaming from './components/Streaming';
import News from './components/News';
import NewsDetail from './components/NewsDetail';
import Join from './components/Join';
import MerchFeedMe from './components/MerchFeedMe';
import StayAlive from './components/StayAlive';
import MerchBirthday from './components/MerchBirthday';
import Icon from './components/Icons';

const ROUTE_LABEL = { home: 'Beranda', 'about-kimmy': 'About Kimmy', 'about-vyrezta': 'About VYRÉZTA', 'project-pinnacle': '#P1nn4clePursuit', 'project-saisho': '#SaishoNoRamune', 'project-vishalarasa': '#Vishalarasa', 'project-aurora': '#Aurora100kmAway', 'project-nalura': '#NaluraXVI', gallery: 'Gallery', jadwal: 'Jadwal Kimmy', streaming: 'Streaming', news: 'News', 'news-detail': 'Detail Berita', gabung: 'Gabung', 'merch-feedme': 'Feed Me', 'merch-stayalive': 'Stay Alive', 'merch-birthday': 'Birthday T-Shirt' };
const ROUTE_TITLE = { home: 'VYRÉZTA - Fanbase Website', 'about-kimmy': 'VYRÉZTA - About Kimmy ', 'about-vyrezta': 'VYRÉZTA - About VYRÉZTA', 'project-pinnacle': 'VYRÉZTA - Pinnacle Pursuit', 'project-saisho': 'VYRÉZTA - Saisho No Ramune', 'project-vishalarasa': 'VYRÉZTA - Vishalarasa', 'project-aurora': 'VYRÉZTA - Aurora a Hundred Kilometer Away', 'project-nalura': 'VYRÉZTA - Nalura XVI', gallery: 'VYRÉZTA - Gallery', jadwal: 'VYRÉZTA - Jadwal Kimmy', streaming: 'VYRÉZTA - Live Streaming', news: 'VYRÉZTA - News JKT48', 'news-detail': 'VYRÉZTA - Detail Berita', gabung: 'VYRÉZTA - Gabung ', 'merch-feedme': 'VYRÉZTA - Feed Me', 'merch-stayalive': 'VYRÉZTA - Stay Alive', 'merch-birthday': 'VYRÉZTA - Kimmy Birthday T-Shirt' };
const SLATS = [0, 1, 2, 3, 4];
const T_SWAP = 760; // halaman diganti saat layar tertutup penuh
const T_OPEN = 900; // lama animasi membuka sebelum overlay disembunyikan

export default function App() {
  const [ready, setReady] = useState(false);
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
          <Calendar />
          <CrossMarquee {...marquees.video} />
          <Videos />
        </main>
      )}

      <Footer />
      <ChatWidget ready={ready} />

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

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        <Icon name="check" size={16} stroke={3} />{toast}
      </div>
    </>
  );
}
