import { useEffect, useMemo, useState } from 'react';
import Icon, { socialIcon } from './Icons';
import { VMark } from './Logo';
import { Button, Reveal, SectionHead } from './Common';
import { footerCols, site } from '../data/content';
import { videos } from '../data/videos';
import { getYouTubeId, useYouTubeMeta } from '../hooks/youtube';
import { events } from '../data/calendar';
import { ROUTE_PATH, goTo, navigate, useDragScroll } from '../hooks/hooks';

/* ================= KALENDER ================= */
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DOW = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export function Calendar() {
  const now = new Date();
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  const [sel, setSel] = useState(null);
  const [dir, setDir] = useState(0);

  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const isToday = (d) => now.getFullYear() === y && now.getMonth() === m && now.getDate() === d;

  const monthEvents = useMemo(
    () => Object.entries(events).filter(([k]) => k.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).sort(),
    [y, m]
  );

  const move = (n) => {
    setDir(n);
    setSel(null);
    let nm = m + n, ny = y;
    if (nm < 0) { nm = 11; ny--; }
    if (nm > 11) { nm = 0; ny++; }
    setM(nm); setY(ny);
  };

  const selEvent = sel ? events[sel] : null;

  return (
    <section id="kalender" className="sec">
      <SectionHead eyebrow="Event calendar" title="Kalender" accent="Kegiatan" ghost="KEGIATAN" row
        desc="Pantau jadwal live streaming, nonton bareng, kopdar, dan kegiatan komunitas VYRÉZTA." />
      <Reveal className="cal">
        <div className="cal-top">
          <h3 key={`${y}${m}`} className={dir > 0 ? 'from-r' : 'from-l'}>{MONTHS[m]} {y}</h3>
          <div className="cal-nav">
            <button className="btn btn-outline btn-sm" onClick={() => move(-1)}><Icon name="left" size={14} />Prev</button>
            <button className="btn btn-dark btn-sm" onClick={() => move(1)}>Next<Icon name="right" size={14} /></button>
          </div>
        </div>
        <div className="cal-body">
          <div>
            <div className="cal-grid">
              {DOW.map((d) => <div className="dow" key={d}>{d}</div>)}
              {Array.from({ length: first }, (_, i) => <div className="day blank" key={`b${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const d = i + 1, k = key(y, m, d), e = events[k];
                const cls = `day ${e ? 'has' : ''} ${isToday(d) ? 'today' : ''} ${sel === k ? 'sel' : ''}`;
                return e ? (
                  <button key={k} className={cls} onClick={() => setSel(sel === k ? null : k)} style={{ '--i': i }}>
                    <b>{d}</b><span className="ev"><i />{e.title}</span>
                  </button>
                ) : (
                  <div key={k} className={cls} style={{ '--i': i }}><b>{d}</b></div>
                );
              })}
            </div>
          </div>

          <aside className="cal-detail">
            {selEvent ? (
              <div className="cd-card" key={sel}>
                <span className="cd-tag">Detail acara</span>
                <h4>{selEvent.title}</h4>
                <p><Icon name="calendar" size={15} />{Number(sel.slice(8))} {MONTHS[m]} {y}</p>
                <p><Icon name="clock" size={15} />{selEvent.time}</p>
                <p><Icon name="pin" size={15} />{selEvent.place}</p>
              </div>
            ) : (
              <div className="cd-card empty">
                <VMark className="cd-mark" mono />
                <p>Klik tanggal bertanda untuk melihat detail acara.</p>
              </div>
            )}
            <div className="cd-list">
              <h5>Bulan ini · {monthEvents.length} acara</h5>
              {monthEvents.length === 0 && <small>Belum ada acara terjadwal.</small>}
              {monthEvents.map(([k, e]) => (
                <button key={k} onClick={() => setSel(k)} className={sel === k ? 'on' : ''}>
                  <b>{k.slice(8)}</b><span>{e.title}<small>{e.time}</small></span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </Reveal>
    </section>
  );
}

/* ================= VIDEO ================= */
/* Data video ada di src/data/videos.js. Judul, tanggal & durasi diambil otomatis dari YouTube. */
export function Videos() {
  const { ref, scrollBy, bind } = useDragScroll();
  const items = useMemo(
    () => videos
      .map((v) => (typeof v === 'string' ? { url: v } : v))
      .map((v) => ({ ...v, id: getYouTubeId(v.url) }))
      .filter((v) => v.id),
    []
  );
  const meta = useYouTubeMeta(items.map((v) => v.id));
  const [playing, setPlaying] = useState(null);

  return (
    <section id="video" className="sec sec-wide">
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
                <h4><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">{title}</a></h4>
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
        <p className="foot-desc">Fanbase resmi {site.name}. Hadir untuk mendukung, merayakan, dan berbagi setiap langkah perjalanan bersama.</p>

        <h2 className="foot-title">Terbang bersama,<br /><em>VYRÉZTA!</em></h2>

        <p className="follow">Ikuti {site.name}</p>
        <div className="socials">
          {site.socials.map((s) => (
            <a key={s.id} target="_blank" href={s.href} aria-label={s.label} title={s.label}><Icon name={socialIcon[s.id]} size={20} /></a>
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
