import { useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import { VMark } from './Logo';
import { Button, Reveal, SectionHead } from './Common';
import { announcement, corners, quickLinks, site, stats, timeline } from '../data/content';
import { ROUTE_PATH, goTo, navigate, useCountUp, useDragScroll, useInView, usePresence, useScrollLock } from '../hooks/hooks';

/* ================= INFO ================= */
export function Info() {
  return (
    <section id="info" className="sec">
      <div className="info-grid">
        <div>
          <SectionHead eyebrow="Agenda & pengumuman" title="Informasi" accent="Terkini" ghost="TERKINI"
            desc="Pengumuman resmi komunitas, info open member, kopdar, serta kegiatan terbaru VYRÉZTA." />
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
              /* #t=0.001 -> browser menampilkan frame pertama video sebagai thumbnail (tanpa poster).
                 Tidak ada autoplay: video baru berputar saat tombol play ditekan. */
              <video
                className="f-player"
                src={`${announcement.video}#t=0.001`}
                controls
                playsInline
                preload="metadata"
              />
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
/* Menerjemahkan isi `link` pada data corners (src/data/content.js) menjadi aksi:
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
      <a className="link-btn" href={`#${ROUTE_PATH[l.route]}`} onClick={(e) => { e.preventDefault(); navigate(l.route, l.section); }}>{inner}</a>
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
export function Moments() {
  const root = useRef(null);
  const video = useRef(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);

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
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <section className={`moments ${paused ? 'paused' : ''}`} ref={root} aria-label="Momen VYRÉZTA">
      <div className={`mo-bg ${site.momentsVideo ? 'has-video' : ''}`}>
        {site.momentsVideo ? (
          <video ref={video} src={site.momentsVideo} autoPlay muted loop playsInline />
        ) : (
          <>
            <div className="mo-sun" />
            <VMark className="mo-mark" />
          </>
        )}
      </div>
      <i className="mo-line v1" /><i className="mo-line v2" /><i className="mo-line h1" />
      <div className="mo-in">
        <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Official teaser</p>
        <h2>{site.judul}</h2>
        <span className="h2-bar" />
        <p className="mo-desc">{site.desc}</p>
        <div className="mo-ctrl">
          <button onClick={togglePlay}><Icon name={paused ? 'play' : 'pause'} size={14} />{paused ? 'Putar' : 'Jeda'}</button>
          {site.momentsVideo && <button onClick={toggleMute}><Icon name={muted ? 'volumeOff' : 'volume'} size={14} />{muted ? 'Suara' : 'Bisukan'}</button>}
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