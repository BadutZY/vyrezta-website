import { useEffect, useMemo, useState } from 'react';
import Icon, { socialIcon } from '../../common/components/Icons';
import { VMark } from '../../common/components/Logo';
import { Button, Reveal, SectionHead } from '../../common/components/Common';
import { footerCols, site } from '../../common/data/content';
import { videos } from './data/videos';
import { getYouTubeId, useYouTubeMeta } from '../../common/hooks/youtube';
import { ROUTE_PATH, goTo, navigate, useDragScroll, useInView } from '../../common/hooks/hooks';

/* Kalender beranda dirender oleh HomeCalendar di src/App.jsx (dimuat saat mendekati layar). */

/* ================= VIDEO ================= */
/* Data video ada di src/pages/home/data/videos.js. Judul, tanggal & durasi diambil otomatis dari YouTube. */
export function Videos() {
  const { ref, scrollBy, bind } = useDragScroll();
  const items = useMemo(
    () => videos
      .map((v) => (typeof v === 'string' ? { url: v } : v))
      .map((v) => ({ ...v, id: getYouTubeId(v.url) }))
      .filter((v) => v.id),
    []
  );
  // judul/durasi dari YouTube baru diambil saat section mendekati layar (bukan saat halaman dibuka)
  const [vref, near] = useInView({ rootMargin: '600px 0px' });
  const meta = useYouTubeMeta(near ? items.map((v) => v.id) : []);
  const [playing, setPlaying] = useState(null);

  return (
    <section id="video" className="sec sec-wide" ref={vref}>
      <div className="sec-inner">
        <SectionHead eyebrow="YouTube" title="Featured" accent="Videos" ghost="VIDEOS" row
          desc="Ikuti keseruan, vlog, show practice, serta momen terbaik VYRÉZTA.">
          <div className="arrows">
            <button className="round" onClick={() => scrollBy(-1)} aria-label="Sebelumnya"><Icon name="left" size={18} /></button>
            <button className="round fill" onClick={() => scrollBy(1)} aria-label="Berikutnya"><Icon name="right" size={18} /></button>
          </div>
        </SectionHead>
      </div>

      {items.length === 0 ? (
        <p className="vid-empty">Video akan segera hadir.</p>
      ) : (
        <div className="rail vids" ref={ref} {...bind}>
          {items.map((v, i) => {
            const m = meta[v.id] || {};
            const title = v.title || m.title || 'Video YouTube';
            const len = v.len || m.len;
            const date = v.date || m.date;
            return (
              <article key={v.id} className="vid" style={{ '--i': i }}>
                <div className="vid-th">
                  {playing === v.id ? (
                    <iframe
                      className="vid-frame"
                      src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`}
                      title={title}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      <span className="film top" /><span className="film bot" />
                      <img className="vid-yt zoom" src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" draggable="false" />
                      <span className="vid-play"><Icon name="play" size={20} /></span>
                      {len && <em>{len}</em>}
                      <button type="button" className="vid-hit" onClick={() => setPlaying(v.id)} aria-label={`Putar ${title}`} />
                    </>
                  )}
                </div>
                <div className="vid-meta"><span>{date || 'Video'}</span><span><Icon name="yt" size={13} />YouTube</span></div>
                <h3><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">{title}</a></h3>
              </article>
            );
          })}
          <span className="rail-end" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}

/* ================= FOOTER ================= */
/* Gelombang api: jumlah sinus, mulus dari tepi ke tepi (tanpa sambungan). */
const FIRE = [
  { base: 120, a: [22, 12, 7], f: [0.011, 0.027, 0.05], p: [0, 1.3, 2.1] },
  { base: 150, a: [20, 10, 6], f: [0.014, 0.031, 0.06], p: [1.1, 0.4, 2.8] },
  { base: 182, a: [14, 8, 5], f: [0.017, 0.038, 0.07], p: [2.2, 1.9, 0.6] },
].map(({ base, a, f, p }) => {
  let d = 'M-300 220';
  for (let x = -300; x <= 1500; x += 15) {
    const y = base + a.reduce((n, amp, i) => n + amp * Math.sin(x * f[i] + p[i]), 0);
    d += `L${x} ${y.toFixed(1)}`;
  }
  return d + 'L1500 220Z';
});

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-brand">
          <VMark className="foot-mark" />
          <b>VYRÉZTA</b>
        </div>
        <p className="foot-desc">{site.name}. Hadir untuk mendukung, merayakan, dan berbagi setiap langkah perjalanan bersama.</p>

        <h2 className="foot-title">Terbang bersama,<br /><em>VYRÉZTA!</em></h2>

        <p className="follow">Ikuti {site.name}</p>
        <div className="socials">
          {site.socials.map((s) => (
            <a key={s.id} target="_blank" rel="noopener noreferrer" href={s.href} aria-label={s.label} title={s.label}><Icon name={socialIcon[s.id]} size={20} /></a>
          ))}
        </div>
      </div>

      <div className="foot-end">
        <div className="fire" aria-hidden="true">
          <svg viewBox="-300 0 1800 220" preserveAspectRatio="none">
            {FIRE.map((d, i) => <path key={i} className={`f f${i + 1}`} d={d} />)}
          </svg>
        </div>
        <div className="foot-bot">
          <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}