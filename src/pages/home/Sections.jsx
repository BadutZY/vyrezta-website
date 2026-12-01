import { useEffect, useRef, useState } from 'react';
import Icon from '../../common/components/Icons';
import { VMark } from '../../common/components/Logo';
import { Button, Reveal, SectionHead } from '../../common/components/Common';
import { announcement, corners, quickLinks, site, stats, timeline } from '../../common/data/content';
import { ROUTE_PATH, goTo, navigate, useCountUp, useDragScroll, useInView, usePresence, useScrollLock } from '../../common/hooks/hooks';

/* Thumbnail video pengumuman: gambar sampul + tombol play. Video baru dimuat dan diputar setelah ditekan. */
function AnnouncementVideo({ src, poster, title }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [posterOk, setPosterOk] = useState(!!poster);

  const start = () => setStarted(true);
  // setelah tombol play ditekan, sumber video baru terpasang lalu diputar
  useEffect(() => {
    const v = ref.current;
    if (started && v) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  }, [started]);

  return (
    <>
      <video
        ref={ref}
        className="f-player"
        src={started ? src : undefined}
        poster={poster}
        controls={started}
        playsInline
        preload="none"
        autoPlay={started}
      />
      {!started && (
        <button type="button" className="f-thumb" onClick={start} aria-label={`Putar video: ${title}`}>
          {posterOk && <img src={poster} alt="" loading="lazy" decoding="async" draggable="false" onError={() => setPosterOk(false)} />}
          <span className="f-thumb-shade" />
          <span className="f-thumb-play"><Icon name="play" size={26} /></span>
        </button>
      )}
    </>
  );
}

/* ================= INFO ================= */
export function Info() {
  return (
    <section id="info" className="sec">
      <div className="info-grid">
        <div>
          <SectionHead eyebrow="Agenda & pengumuman" title="Informasi" accent="Terkini" ghost="TERKINI"
            desc="Contoh pengumuman, info kegiatan, dan konten simulasi untuk kebutuhan portofolio desain." />
          <p className="count"><b>01</b> pengumuman aktif</p>
          <ul className="quick">
            {quickLinks.map((q, i) => (
              <Reveal as="li" key={q.title} delay={i * 80}>
                <a href={ROUTE_PATH[q.target] ? `#${ROUTE_PATH[q.target]}` : `#${q.target}`} onClick={(e) => { e.preventDefault(); ROUTE_PATH[q.target] ? navigate(q.target) : goTo(q.target); }}>
                  <span className="q-ic"><Icon name={q.icon} size={18} /></span>
                  <span className="q-tx"><b>{q.title}</b><small>{q.desc}</small></span>
                  <Icon name="arrow" size={16} className="q-ar" />
                </a>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal as="article" className="feature" delay={120}>
          <span className="f-num">01</span>
          <span className="f-badge"><i />{announcement.badge}</span>
          <div className="f-video" style={{ aspectRatio: announcement.ratio || '16 / 9' }}>
            {announcement.video ? (
              /* Video 9 MB ini TIDAK diunduh saat halaman dibuka: yang tampil hanya thumbnail kecil (announcement.poster di content.js),
                 video baru diunduh saat tombol play ditekan. Ini penyebab terbesar skor PageSpeed mobile
                 turun, karena dulu seluruh video ikut terunduh di beranda. */
              <AnnouncementVideo src={announcement.video} poster={announcement.poster} title={announcement.title} />
            ) : (
              <div className="f-art"><VMark className="f-mark" /><div className="f-lines" /></div>
            )}
          </div>
          <h3>{announcement.title}</h3>
          <p>{announcement.body}</p>
          <div className="f-meta">
            <span><Icon name="calendar" size={14} />{announcement.date}</span>
            <span><Icon name="pin" size={14} />{announcement.place}</span>
          </div>
          <Button variant="dark" target="_blank" href={announcement.selengkapnya}>Selengkapnya</Button>
        </Reveal>
      </div>

      <Stats />
    </section>
  );
}

function Stat({ s, run }) {
  const v = useCountUp(s.value, run);
  return (
    <div className="stat">
      <b>{v.toLocaleString('id-ID')}<em>{s.suffix}</em></b>
      <span>{s.label}</span>
    </div>
  );
}
function Stats() {
  const [ref, inView] = useInView({ threshold: 0.4 });
  return (
    <div className={`stats ${inView ? 'in' : ''}`} ref={ref}>
      {stats.map((s) => <Stat key={s.label} s={s} run={inView} />)}
    </div>
  );
}

/* ================= JELAJAH ================= */
/* Menerjemahkan isi `link` pada data corners (src/common/data/content.js) menjadi aksi:
   - 'https://...' / 'http://...' / 'mailto:...'  → website lain (tab baru)
   - 'gallery', 'about-kimmy', 'gabung', ...       → halaman di website ini (nama route di ROUTE_PATH)
   - 'about-kimmy#videos'                          → halaman tertentu + langsung scroll ke section-nya
   - '#kalender' / '#jelajah'                      → scroll ke section di halaman utama
   - kosong                                        → tampil popup "sedang disiapkan" */
function resolveLink(raw) {
  const link = (raw || '').trim();
  if (!link) return { type: 'none' };
  if (/^(https?:\/\/|mailto:|tel:)/i.test(link)) return { type: 'external', href: link };
  if (link.startsWith('#')) return { type: 'section', id: link.slice(1) };
  const [name, section] = link.split('#');
  const route = ROUTE_PATH[name] ? name : Object.keys(ROUTE_PATH).find((k) => ROUTE_PATH[k] === '/' + name.replace(/^\/+/, ''));
  if (route) return { type: 'page', route, section };
  return { type: 'none' };
}

function CornerLink({ corner, onFallback }) {
  const l = resolveLink(corner.link);
  const label = corner.linkLabel || 'Buka halaman';
  const inner = <>{label} <Icon name="arrow" size={14} /></>;
  if (l.type === 'external') {
    return <a className="link-btn" href={l.href} target="_blank" rel="noopener noreferrer">{inner}</a>;
  }
  if (l.type === 'page') {
    return (
      <a className="link-btn" href={ROUTE_PATH[l.route]} onClick={(e) => { e.preventDefault(); navigate(l.route, l.section); }}>{inner}</a>
    );
  }
  if (l.type === 'section') {
    return <a className="link-btn" href={`#${l.id}`} onClick={(e) => { e.preventDefault(); goTo(l.id); }}>{inner}</a>;
  }
  return <button className="link-btn" type="button" onClick={onFallback}>{inner}</button>;
}

export function Explore() {
  const { ref, progress, scrollBy, bind } = useDragScroll();
  const [open, setOpen] = useState(null);
  const [modalShown, modalClosing] = usePresence(!!open, 300);
  const lastOpen = useRef(open);
  if (open) lastOpen.current = open;
  const m = open || lastOpen.current;
  useScrollLock(modalShown);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(null);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  return (
    <section id="jelajah" className="sec sec-wide">
      <div className="sec-inner">
        <SectionHead eyebrow="Jelajahi VYRÉZTA" title="Eksplorasi seluruh sudut" accent="VYRÉZTA" ghost="SUDUT VYRÉZTA" row
          desc="Jelajahi semua tentang kami">
          <div className="arrows">
            <button className="round" onClick={() => scrollBy(-1)} aria-label="Sebelumnya"><Icon name="left" size={18} /></button>
            <button className="round fill" onClick={() => scrollBy(1)} aria-label="Berikutnya"><Icon name="right" size={18} /></button>
          </div>
        </SectionHead>
        <p className="hint"><i />Geser untuk menjelajah {corners.length} sudut</p>
      </div>

      <div className="rail" ref={ref} {...bind}>
        {corners.map((c, i) => (
          <article key={c.title} className={`corner tone-${c.tone}`} style={{ '--i': i }}>
            <header><span>{c.kicker}</span>{c.badge && <em>{c.badge}</em>}</header>
            <div className="corner-art">
              <Icon name={c.icon} size={44} stroke={1.6} />
              <VMark className="corner-mark" mono />
            </div>
            <small className="corner-n">{String(i + 1).padStart(2, '0')}</small>
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
            <CornerLink corner={c} onFallback={() => setOpen(c)} />
          </article>
        ))}
        <span className="rail-end" aria-hidden="true" />
      </div>

      <div className="sec-inner">
        <div className="rail-progress" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0.12, progress)})` }} /></div>
      </div>

      {modalShown && m && (
        <div className={`modal ${modalClosing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={m.title} onClick={() => setOpen(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="round modal-x" onClick={() => setOpen(null)} aria-label="Tutup"><Icon name="close" size={18} /></button>
            <span className="modal-ic"><Icon name={m.icon} size={30} stroke={1.6} /></span>
            <small>{m.kicker}</small>
            <h3>{m.title}</h3>
            <p>{m.desc}</p>
            <p className="modal-note"><VMark className="eyebrow-mark" />Halaman ini sedang disiapkan oleh admin. Nantikan kabar terbarunya segera.</p>
            <div className="modal-cta">
              <Button variant="red" icon={null} onClick={() => setOpen(null)}>Tutup</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ================= MOMENTS ================= */
/* Video Moments punya 2 versi (lihat site.momentsVideo & site.momentsVideoMobile di content.js).
   Versi dipilih dari orientasi layar: tegak (portrait) = video mobile, mendatar (landscape) = video desktop.
   Karena memakai orientasi layar sungguhan, pilihan ikut berganti saat HP diputar atau saat masuk layar penuh,
   dan HP yang dimiringkan tetap mendapat video 16:9. Hanya satu video yang diunduh, sesuai yang dipilih. */
function usePortrait() {
  const q = '(orientation: portrait)';
  const [portrait, setPortrait] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setPortrait(mq.matches);
    on();
    if (mq.addEventListener) mq.addEventListener('change', on); else mq.addListener(on);
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', on); else mq.removeListener(on); };
  }, []);
  return portrait;
}

export function Moments() {
  const root = useRef(null);
  const video = useRef(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const portrait = usePortrait();
  const [mobileFail, setMobileFail] = useState(false); // file video mobile belum ada / gagal dimuat -> pakai video desktop
  const [ready, setReady] = useState(false); // video sudah punya gambar pertama -> foto pengganti dipudarkan
  const [posterMobileFail, setPosterMobileFail] = useState(false); // foto mobile belum ada -> pakai foto desktop
  const [posterFail, setPosterFail] = useState(false); // foto desktop juga belum ada -> tidak menampilkan foto
  const [near, setNear] = useState(false); // video baru diunduh saat section mendekati layar (hemat data & CPU di beranda)
  const [vis, setVis] = useState(false); // video hanya diputar saat terlihat
  const wantMobile = portrait && !!site.momentsVideoMobile && !mobileFail;
  const src = wantMobile ? site.momentsVideoMobile : (site.momentsVideo || site.momentsVideoMobile);
  /* Foto pengganti selama video loading (site.momentsPoster & site.momentsPosterMobile di content.js), dipilih dengan orientasi yang sama seperti video */
  const wantPosterMobile = portrait && !!site.momentsPosterMobile && !posterMobileFail;
  const poster = wantPosterMobile ? site.momentsPosterMobile : (site.momentsPoster || '');

  // ganti video (layar diputar) -> tampilkan foto lagi sampai video baru siap
  useEffect(() => { setReady(false); }, [src]);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); setVis(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      setVis(e.isIntersecting);
    }, { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (vis && !paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else v.pause();
  }, [vis, paused, near, src]);

  /* Saat sumber video berganti (layar diputar), pertahankan status bisu dan jeda yang dipilih pengunjung */
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = muted;
    if (paused) v.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const togglePlay = () => {
    setPaused((p) => {
      const n = !p;
      if (video.current) n ? video.current.pause() : video.current.play();
      return n;
    });
  };
  const toggleMute = () => {
    const next = !muted;
    if (video.current) video.current.muted = next;
    setMuted(next);
  };
  const full = () => {
    const el = root.current;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      return;
    }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) req.call(el);
    else video.current?.webkitEnterFullscreen?.(); // iPhone: hanya elemen video yang bisa layar penuh
  };

  return (
    <section className={`moments ${paused ? 'paused' : ''}`} ref={root} aria-label="Momen VYRÉZTA">
      <div className={`mo-bg ${src ? 'has-video' : ''}`}>
        {src ? (
          <video ref={video} src={near ? src : undefined} preload="none" autoPlay muted loop playsInline
            onLoadedData={() => setReady(true)} onPlaying={() => setReady(true)}
            onError={() => { if (wantMobile) setMobileFail(true); }} />
        ) : (
          <>
            <div className="mo-sun" />
            <VMark className="mo-mark" />
          </>
        )}
        {poster && !posterFail && (
          <img
            key={poster}
            className={`mo-poster ${src && ready ? 'hide' : ''}`}
            src={poster}
            alt=""
            decoding="async"
            draggable="false"
            onError={() => { if (wantPosterMobile) setPosterMobileFail(true); else setPosterFail(true); }}
          />
        )}
      </div>
      <div className="mo-in">
        <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Kimmy Moment</p>
        <h2>{site.judul}</h2>
        <span className="h2-bar" />
        <p className="mo-desc">{site.desc}</p>
        <div className="mo-ctrl">
          <button onClick={togglePlay}><Icon name={paused ? 'play' : 'pause'} size={14} />{paused ? 'Putar' : 'Jeda'}</button>
          {src && <button onClick={toggleMute}><Icon name={muted ? 'volumeOff' : 'volume'} size={14} />{muted ? 'Suara' : 'Bisukan'}</button>}
          <button onClick={full}><Icon name="expand" size={14} />Layar penuh</button>
        </div>
      </div>
    </section>
  );
}

/* ================= PERJALANAN ================= */
export function Journey() {
  const [ref, inView] = useInView({ threshold: 0.2 });
  return (
    <section id="perjalanan" className="sec">
      <SectionHead eyebrow="About · Perjalanan" title="Jejak" accent="Perjalanan" ghost="JOURNEY"
        desc="Dari langkah pertama hingga hari ini. Setiap tahun membawa cerita baru untuk kita semua." />
      <div ref={ref} className={`timeline ${inView ? 'in' : ''}`}>
        <span className="tl-line"><i /></span>
        {timeline.map((t, i) => (
          <div className="tl-item" key={t.year} style={{ '--i': i }}>
            <span className="tl-year">{t.year}</span>
            <span className="tl-dot"><VMark mono /></span>
            <div className="tl-card"><h3>{t.title}</h3><p>{t.desc}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}