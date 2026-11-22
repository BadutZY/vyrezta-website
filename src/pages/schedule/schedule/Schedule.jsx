import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../../common/components/Icons';
import { VMark } from '../../../common/components/Logo';
import { Button, Reveal, SectionHead } from '../../../common/components/Common';
import { navigate, onUrlChange, pushUrl, replaceUrl, usePresence, useScrollLockSoft } from '../../../common/hooks/hooks';
import {
  downloadICS, endOf, kindLabel, relativeDays, statusOf, teamLabel,
  useCalendarItems, useNow, whenLabel,
} from './js/schedule';
import { DOW_SHORT, MONTHS_ID, MONTHS_SHORT, dayKey, dayKeyOf, longDate, monthKeyOf, timeLabel, wib } from '../../../../shared/time.js';
import { KIMMY, isKimmy } from '../../../../shared/kimmy.js';

const p2 = (n) => String(n).padStart(2, '0');
const STATUS_TEXT = { live: 'Sedang berlangsung', today: 'Hari ini', upcoming: 'Akan datang', done: 'Selesai' };
const LIVE_STATUS_TEXT = { live: 'Sedang LIVE', today: 'Hari ini', upcoming: 'Akan datang', done: 'Sudah selesai' };
const DETAIL_RE = /^\/jadwal\/([^/?#]+)/;
const readOpenId = () => {
  if (typeof location === 'undefined') return null;
  const m = location.pathname.match(DETAIL_RE);
  try { return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
};
export const detailPath = (it) => `/jadwal/${encodeURIComponent(it.id)}`;

/* ============================================================
   Potongan kecil
   ============================================================ */
function Face({ p, className = '', style }) {
  const [bad, setBad] = useState(false);
  if (!p) return null;
  if (!p.img || bad) return <span className={`sch-face ph ${className}`} style={style} aria-hidden="true">{String(p.name || '?').charAt(0)}</span>;
  return <img className={`sch-face ${className}`} style={style} src={p.img} alt="" loading="lazy" decoding="async" draggable="false" onError={() => setBad(true)} />;
}

function StatusChip({ status, kind }) {
  return <span className={`sch-status ${status}`}><i />{(kind === 'live' ? LIVE_STATUS_TEXT : STATUS_TEXT)[status]}</span>;
}

/** Ikon + nama platform live (IDN Live / Showroom). */
function PlatformBadge({ it, className = 'sc-tag' }) {
  const [bad, setBad] = useState(false);
  return (
    <span className={`${className} plat ${it.platform || ''}`}>
      {it.platformIcon && !bad
        ? <img src={it.platformIcon} alt="" width="14" height="14" loading="lazy" decoding="async" onError={() => setBad(true)} />
        : <Icon name="radio" size={12} />}
      {it.platformName || 'Live'}
    </span>
  );
}

function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, to - now);
  const parts = [
    [Math.floor(ms / 86400e3), 'Hari'],
    [Math.floor(ms / 3600e3) % 24, 'Jam'],
    [Math.floor(ms / 60e3) % 60, 'Menit'],
    [Math.floor(ms / 1e3) % 60, 'Detik'],
  ];
  return (
    <div className="sch-count" role="timer" aria-label="Hitung mundur menuju show">
      {parts.map(([v, l]) => (
        <div key={l}><b>{p2(v)}</b><small>{l}</small></div>
      ))}
    </div>
  );
}

const others = (it) => (it.members || []).filter((m) => !isKimmy(m));

/* ============================================================
   Kartu show (tiket)
   ============================================================ */
const ShowCard = memo(function ShowCard({ it, i, st, rel, onOpen }) {
  const w = wib(it.startAt);
  const rest = others(it);
  const birthday = it.seitansai && it.seitansai.length > 0;
  const grad = it.graduation && it.graduation.length > 0;
  const isLive = it.kind === 'live';
  return (
    <div className="sc-wrap" style={{ '--i': i }}>
    <article className={`sc ${st} k-${it.kind}`}>
      <span className="sc-shine" aria-hidden="true" />
      <div className="sc-date" aria-hidden="true">
        <small>{DOW_SHORT[w.dow]}</small>
        <b>{w.d}</b>
        <span>{MONTHS_SHORT[w.m]}</span>
        <em>{w.y}</em>
      </div>

      <div className="sc-main">
        <div className="sc-tags">
          <span className="sc-tag">{isLive ? kindLabel(it.kind) : teamLabel(it.team) || kindLabel(it.kind)}</span>
          {isLive && <PlatformBadge it={it} />}
          {birthday && <span className="sc-tag gold"><Icon name="cake" size={12} />Birthday</span>}
          {grad && <span className="sc-tag gold"><Icon name="cap" size={12} />Graduation</span>}
          <StatusChip status={st} kind={it.kind} />
        </div>
        <h3>{it.title}</h3>
        {isLive && it.description && <p className="sc-desc">{it.description}</p>}
        <p className="sc-meta">
          {!isLive && <span><Icon name="clock" size={14} />{whenLabel(it)}</span>}
          {it.place && <span><Icon name="pin" size={14} />{it.place}</span>}
          {st === 'upcoming' && rel && <span className="rel">{rel}</span>}
        </p>
      </div>

      <div className="sc-foot">
        <span className="sc-kimmy"><Face p={it.kimmy} /><em>{KIMMY.nickname}</em></span>
        {rest.length > 0 && (
          <span className="sc-stack" role="group" aria-label={`Bersama ${rest.length} member lain`}>
            {rest.slice(0, 5).map((m, k) => <Face key={m.slug || m.name} p={m} style={{ '--k': k }} />)}
            {rest.length > 5 && <i className="sc-more">+{rest.length - 5}</i>}
          </span>
        )}
        <span className="sc-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
      </div>

      <button type="button" className="sc-hit" onClick={(e) => onOpen(it, e)} aria-label={`Lihat detail ${it.title}, ${longDate(it.startAt)}`} />
    </article>
    </div>
  );
});

function SkeletonCards({ n = 3 }) {
  return (
    <div className="sc-grid" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <div className="sc-skel" key={i} style={{ '--i': i }} />)}
    </div>
  );
}

/* ============================================================
   Show berikutnya (hero)
   ============================================================ */
function NextUp({ it, now, loading, onOpen }) {
  if (!it) {
    return (
      <aside className="sn empty">
        <VMark className="sn-mark" mono />
        <small>Show Kimmy berikutnya</small>
        <h2>{loading ? 'Memuat jadwal…' : 'Belum ada jadwal'}</h2>
        <p>
          {loading
            ? 'Mengambil jadwal terbaru dari JKT48 Connect.'
            : 'Lineup theater biasanya baru diumumkan beberapa hari sebelum show. Begitu Kimmy masuk lineup, jadwalnya muncul di sini otomatis.'}
        </p>
      </aside>
    );
  }
  const w = wib(it.startAt);
  const st = statusOf(it, now);
  const rest = others(it);
  const isLive = it.kind === 'live';
  return (
    <aside className={`sn ${st}`}>
      <span className="sn-lines" aria-hidden="true" />
      <VMark className="sn-mark" mono />
      <div className="sn-top">
        <small><i />{isLive ? 'Kimmy sedang live' : 'Show Kimmy berikutnya'}</small>
        <span>{isLive ? it.platformName : teamLabel(it.team) || kindLabel(it.kind)}</span>
      </div>
      <h2>{it.title}</h2>
      {isLive && it.description && <p className="sn-desc">{it.description}</p>}
      <div className="sn-when">
        <b>{w.d}</b>
        <div>
          <small>{longDate(it.startAt).split(',')[0]}</small>
          <span>{MONTHS_ID[w.m]} {w.y}</span>
          {isLive ? <strong>Live Streaming</strong> : <strong>{timeLabel(it.startAt)} <em>WIB</em></strong>}
        </div>
      </div>
      {st === 'live' ? (
        <div className="sch-live"><i />{isLive ? `Live sekarang di ${it.platformName}` : 'Sedang berlangsung sekarang'}</div>
      ) : (
        <div className="sn-count"><small>Mulai dalam</small><Countdown to={Date.parse(it.startAt)} /></div>
      )}
      <div className="sn-foot">
        {rest.length > 0 && (
          <span className="sc-stack" role="group" aria-label={`Bersama ${rest.length} member lain`}>
            {rest.slice(0, 6).map((m, k) => <Face key={m.slug || m.name} p={m} style={{ '--k': k }} />)}
            {rest.length > 6 && <i className="sc-more">+{rest.length - 6}</i>}
          </span>
        )}
        {isLive && st === 'live' && it.url && <a className="sn-btn" href={it.url} target="_blank" rel="noopener noreferrer">Tonton<Icon name="arrowUpRight" size={15} /></a>}
        <button type="button" className="sn-btn" onClick={(e) => onOpen(it, e)}>Lihat detail<Icon name="arrow" size={15} /></button>
      </div>
    </aside>
  );
}

/* ============================================================
   Kalender (dipakai Home & halaman Jadwal)
   ============================================================ */
const nowYm = () => { const w = wib(Date.now()); return { y: w.y, m: w.m }; };

export function CalendarPanel({ items, onOpen, ym, onYm, openLabel = 'Lihat lineup & detail' }) {
  const [innerYm, setInnerYm] = useState(nowYm);
  const cur = ym || innerYm;
  const setCur = onYm || setInnerYm;
  const { y, m } = cur;
  const [sel, setSel] = useState(null);
  const [dir, setDir] = useState(0);
  const today = dayKeyOf(useNow(60000));

  const byDay = useMemo(() => {
    const map = new Map();
    for (const it of items) {
      if (!map.has(it.dayKey)) map.set(it.dayKey, []);
      map.get(it.dayKey).push(it);
    }
    for (const list of map.values()) list.sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
    return map;
  }, [items]);

  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const prefix = `${y}-${p2(m + 1)}`;
  const monthItems = useMemo(
    () => items.filter((it) => it.dayKey.startsWith(prefix)).sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt)),
    [items, prefix]
  );
  const selItems = sel ? byDay.get(sel) || [] : [];

  const move = (n) => {
    setDir(n);
    setSel(null);
    let nm = m + n;
    let ny = y;
    if (nm < 0) { nm = 11; ny--; }
    if (nm > 11) { nm = 0; ny++; }
    setCur({ y: ny, m: nm });
  };
  const jumpToday = () => {
    const t = nowYm();
    setDir(t.y * 12 + t.m >= y * 12 + m ? 1 : -1);
    setSel(today);
    setCur(t);
  };

  return (
    <>
      <div className="cal-top">
        <h3 key={`${y}${m}`} className={dir > 0 ? 'from-r' : 'from-l'}>{MONTHS_ID[m]} {y}</h3>
        <div className="cal-nav">
          <button className="btn btn-outline btn-sm" onClick={jumpToday}>Hari ini</button>
          <button className="btn btn-outline btn-sm" onClick={() => move(-1)} aria-label="Bulan sebelumnya"><Icon name="left" size={14} />Prev</button>
          <button className="btn btn-dark btn-sm" onClick={() => move(1)} aria-label="Bulan berikutnya">Next<Icon name="right" size={14} /></button>
        </div>
      </div>

      <div className="cal-body">
        <div>
          <div className="cal-grid">
            {DOW_SHORT.map((d) => <div className="dow" key={d}>{d}</div>)}
            {Array.from({ length: first }, (_, i) => <div className="day blank" key={`b${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const d = i + 1;
              const k = dayKey(y, m, d);
              const list = byDay.get(k);
              const cls = `day ${list ? 'has' : ''} ${k === today ? 'today' : ''} ${sel === k ? 'sel' : ''}`;
              if (!list) return <div key={k} className={cls} style={{ '--i': i }}><b>{d}</b></div>;
              return (
                <button
                  key={k}
                  className={cls}
                  style={{ '--i': i }}
                  onClick={() => setSel(sel === k ? null : k)}
                  aria-pressed={sel === k}
                  aria-label={`${d} ${MONTHS_ID[m]}: ${list.map((t) => t.title).join(', ')}`}
                >
                  <b>{d}</b>
                  <span className="evs">
                    {list.slice(0, 3).map((e, j) => (
                      <span key={e.id} className={`ev k-${e.kind} ${j > 0 ? 'sub' : ''}`}><i />{e.title}</span>
                    ))}
                    {list.length > 1 && <span className="ev-more">+{list.length - 1}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <ul className="cal-legend" aria-label="Keterangan warna">
            <li className="k-theater"><i />Theater</li>
            <li className="k-event"><i />Event</li>
            <li className="k-live"><i />Live Streaming</li>
            <li className="k-community"><i />Kegiatan komunitas</li>
          </ul>
        </div>

        <aside className="cal-detail">
          {selItems.length > 0 ? (
            selItems.map((e) => (
              <div className="cd-card" key={e.id}>
                <span className="cd-tag">{e.kind === 'community' ? 'Detail acara' : kindLabel(e.kind)}</span>
                <h4>{e.title}</h4>
                <p><Icon name="calendar" size={15} />{longDate(e.startAt)}</p>
                {e.kind !== 'live' && <p><Icon name="clock" size={15} />{whenLabel(e)}</p>}
                {e.place && <p><Icon name={e.kind === 'live' ? 'radio' : 'pin'} size={15} />{e.kind === 'live' ? `Live di ${e.place}` : e.place}</p>}
                {e.kind === 'live' && e.description && <p className="cd-desc">{e.description}</p>}
                {e.kind !== 'community' && (
                  <>
                    {e.kind !== 'live' && <p><Icon name="users" size={15} />{KIMMY.nickname} + {others(e).length} member</p>}
                    <button type="button" className="cd-open" onClick={(ev) => onOpen(e, ev)}>{e.kind === 'live' ? 'Lihat detail live' : openLabel}<Icon name="arrow" size={15} /></button>
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="cd-card empty">
              <VMark className="cd-mark" mono />
              <p>Klik tanggal bertanda untuk melihat detail acara.</p>
            </div>
          )}
          <div className="cd-list">
            <h4>Bulan ini · {monthItems.length} acara</h4>
            {monthItems.length === 0 && <small>Belum ada acara terjadwal.</small>}
            {monthItems.map((e) => (
              <button key={e.id} onClick={() => setSel(e.dayKey)} className={sel === e.dayKey ? 'on' : ''}>
                <b>{e.dayKey.slice(8)}</b><span>{e.title}{e.kind === 'live' ? <small>{e.platformName}</small> : <small>{whenLabel(e)}</small>}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

/** Section "Kalender Kegiatan" di Home: memakai data yang sama dengan halaman Jadwal. */
export function CalendarSection() {
  const { items } = useCalendarItems();
  const open = useCallback((it) => { pushUrl(detailPath(it)); }, []);
  return (
    <section id="kalender" className="sec">
      <SectionHead
        eyebrow="Event calendar" title="Kalender" accent="Kegiatan" ghost="KEGIATAN" row
        desc="Pantau jadwal theater Kimmy."
      >
        <Button variant="dark" icon="arrow" href="/jadwal" onClick={(e) => { e.preventDefault(); navigate('jadwal'); }}>Lihat semua jadwal</Button>
      </SectionHead>
      <Reveal className="cal">
        <CalendarPanel items={items} onOpen={open} />
      </Reveal>
    </section>
  );
}

/* ============================================================
   Detail show (modal / bottom sheet)
   ============================================================ */
function ShowDetail({ item, onClose }) {
  const open = !!item;
  const last = useRef(item);
  if (item) last.current = item;
  const [shown, closing] = usePresence(open, 320);
  useScrollLockSoft(shown);
  const it = item || last.current;
  const now = useNow(30000);
  const closeRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    closeRef.current && closeRef.current.focus({ preventScroll: true });
    document.documentElement.classList.add('sd-open');
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      document.documentElement.classList.remove('sd-open');
      prev && prev.focus && prev.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(() => { setCopied(false); }, [it && it.id]);

  if (!shown || !it || typeof document === 'undefined') return null;

  const st = statusOf(it, now);
  const rest = others(it);
  const w = wib(it.startAt);
  const birthday = it.seitansai || [];
  const grad = it.graduation || [];
  const songs = (it.setlist && it.setlist.songs) || [];
  const poster = it.posters && (it.posters.banner || it.posters.portrait);
  const isLive = it.kind === 'live';

  const copy = async () => {
    const url = `${location.origin}${detailPath(it)}`;
    try { await navigator.clipboard.writeText(url); } catch (e) {
      const t = document.createElement('textarea');
      t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const ticketLabel = it.kind === 'live'
    ? (st === 'live' ? `Tonton di ${it.platformName || 'platform'}` : `Buka ${it.platformName || 'platform'}`)
    : st === 'done' ? 'Lihat di jkt48.com' : it.kind === 'theater' ? 'Beli tiket di jkt48.com' : 'Info di jkt48.com';

  return createPortal(
    <div className={`sd ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={it.title} onClick={onClose}>
      <article className={`sd-panel ${st}`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="sd-x" onClick={onClose} aria-label="Tutup detail"><Icon name="close" size={20} /></button>

        <header className="sd-hero">
          <span className="sd-lines" aria-hidden="true" />
          <VMark className="sd-mark" mono />
          <div className="sd-tags">
            <span className="sd-chip">{isLive ? it.platformName || 'Live' : teamLabel(it.team) || kindLabel(it.kind)}</span>
            <span className="sd-chip ghost">{kindLabel(it.kind)}</span>
            {birthday.length > 0 && <span className="sd-chip gold"><Icon name="cake" size={13} />Birthday Show</span>}
            {grad.length > 0 && <span className="sd-chip gold"><Icon name="cap" size={13} />Graduation</span>}
          </div>
          <h2>{it.title}</h2>
          <p className="sd-when">{isLive ? `${longDate(it.startAt)} · ${it.platformName || 'Live'}` : `${longDate(it.startAt)} · ${whenLabel(it)}`}</p>
          <div className="sd-state">
            <StatusChip status={st} kind={it.kind} />
            {(st === 'upcoming' || st === 'today') && <span className="sd-rel">{relativeDays(it, now)}</span>}
          </div>
          {(st === 'upcoming' || st === 'today') && <Countdown to={Date.parse(it.startAt)} />}
        </header>

        <div className="sd-body">
          <ul className="sd-tiles">
            <li><Icon name="calendar" size={18} /><small>Tanggal</small><b>{w.d} {MONTHS_ID[w.m]} {w.y}</b></li>
            {isLive
              ? <li><Icon name="radio" size={18} /><small>Platform</small><b>{it.platformName || 'Live'}</b></li>
              : <li><Icon name="users" size={18} /><small>Tim</small><b>{teamLabel(it.team) || kindLabel(it.kind)}</b></li>}
            {!isLive && <li><Icon name="clock" size={18} /><small>Waktu</small><b>{whenLabel(it)}</b></li>}
            {!isLive && it.place && <li><Icon name="pin" size={18} /><small>Tempat</small><b>{it.place}</b></li>}
            {isLive && it.peakViewers > 0 && <li><Icon name="users" size={18} /><small>Penonton tertinggi</small><b>{new Intl.NumberFormat('id-ID').format(it.peakViewers)}</b></li>}
          </ul>

          <section className="sd-kimmy">
            <div className="sd-kimmy-photo"><Face p={it.kimmy} /><span aria-hidden="true"><Icon name="star" size={13} /></span></div>
            <div>
              <small>{isLive ? 'Live streaming oleh' : 'Tampil di show ini'}</small>
              <h3>{KIMMY.fullName}</h3>
              <p>{isLive ? `Kimmy · ${st === 'live' ? 'sedang live' : 'live'} di ${it.platformName || 'platform live'}` : `Kimmy · bersama ${rest.length} member lain`}</p>
            </div>
          </section>

          {birthday.length > 0 && (
            <section className="sd-sec special">
              <h4><Icon name="cake" size={18} />Special Birthday Show</h4>
              <ul className="sd-special">
                {birthday.map((m) => (
                  <li key={m.slug || m.name}>
                    <span className="sd-hbd"><Face p={m} /><em>HBD</em></span>
                    <b>{m.name}</b>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {grad.length > 0 && (
            <section className="sd-sec special">
              <h4><Icon name="cap" size={18} />Graduation</h4>
              <ul className="sd-special">
                {grad.map((m) => (
                  <li key={m.slug || m.name}><span className="sd-hbd"><Face p={m} /></span><b>{m.name}</b></li>
                ))}
              </ul>
            </section>
          )}

          {isLive && (
            <section className="sd-sec">
              <h4><Icon name="radio" size={18} />Tentang live ini</h4>
              <p className="sd-note">{it.description}</p>
              {it.liveTitle && <p className="sd-note">Judul live: <b>{it.liveTitle}</b></p>}
            </section>
          )}

          {!isLive && (
          <section className="sd-sec">
            <h4><Icon name="users" size={18} />Tampil bersama Kimmy<em>{rest.length}</em></h4>
            {rest.length === 0 ? (
              <p className="sd-note">Member lain belum tercantum untuk jadwal ini.</p>
            ) : (
              <ul className="sd-grid">
                {rest.map((m, k) => (
                  <li key={m.slug || m.name} style={{ '--k': Math.min(k, 14) }}>
                    <span className="sd-ph"><Face p={m} /></span>
                    <b>{m.name}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>
          )}

          {songs.length > 0 && (
            <section className="sd-sec">
              <h4><Icon name="music" size={18} />Setlist</h4>
              <ol className="sd-songs">
                {songs.map((s, k) => <li key={`${k}-${s}`}><i>{p2(k + 1)}</i>{s}</li>)}
              </ol>
            </section>
          )}

          {it.recordings && it.recordings.length > 0 && (
            <section className="sd-sec">
              <h4><Icon name="yt" size={18} />Rekaman</h4>
              <div className="sd-links">
                {it.recordings.map((r, k) => (
                  <a key={r.url} className="btn btn-outline btn-sm" href={r.url} target="_blank" rel="noopener noreferrer">
                    {r.title || `Tonton rekaman${it.recordings.length > 1 ? ` ${k + 1}` : ''}`}<Icon name="arrowUpRight" size={14} />
                  </a>
                ))}
              </div>
            </section>
          )}

          {poster && (
            <figure className="sd-poster">
              <img src={poster} alt={`Poster jadwal ${it.title}`} loading="lazy" decoding="async" />
            </figure>
          )}
        </div>

        <footer className="sd-actions">
          {it.url && (
            <a className="btn btn-red" href={it.url} target="_blank" rel="noopener noreferrer"><span>{ticketLabel}</span><Icon name={it.kind === 'live' ? 'arrowUpRight' : 'ticket'} size={16} className="btn-ic" /></a>
          )}
          {st !== 'done' && !isLive && (
            <button type="button" className="btn btn-outline" onClick={() => downloadICS(it)}><span>Tambah ke kalender</span><Icon name="download" size={16} className="btn-ic" /></button>
          )}
          <button type="button" className="btn btn-outline" onClick={copy}><span>{copied ? 'Tautan tersalin' : 'Salin tautan'}</span><Icon name={copied ? 'check' : 'link'} size={16} className="btn-ic" /></button>
        </footer>
      </article>
    </div>,
    document.body
  );
}

/* ============================================================
   Status sinkronisasi
   ============================================================ */
function SyncPill({ status, error, syncedAt, count }) {
  const busy = status === 'idle' || status === 'loading';
  let tone = 'ok';
  let text = `Tersinkron${syncedAt ? ` · ${timeLabel(syncedAt)} WIB` : ''}`;
  if (busy) { tone = 'busy'; text = count ? 'Memperbarui jadwal…' : 'Menyinkronkan jadwal…'; }
  else if (status === 'error') { tone = 'warn'; text = count ? 'Offline · memakai data tersimpan' : 'Tidak dapat memuat jadwal'; }
  else if (error) { tone = 'warn'; text = 'Sinkronisasi tertunda · memakai data tersimpan'; }
  return (
    <div className={`sch-sync ${tone}`} title={error || ''} role="status" aria-live="polite">
      <i /><span>{text}</span>
    </div>
  );
}

/* ============================================================
   Halaman Jadwal
   ============================================================ */
export default function Jadwal() {
  const { items, kimmy, status, error, syncedAt } = useCalendarItems();
  const now = useNow(30000);
  const [ym, setYm] = useState(nowYm);
  const [filter, setFilter] = useState('month'); // month | upcoming | past

  /* ----- detail via path: /jadwal/<id> (bisa dibagikan, tombol Back menutup) ----- */
  const [openId, setOpenId] = useState(readOpenId);
  const pushed = useRef(false);
  useEffect(() => {
    const on = () => setOpenId(readOpenId());
    return onUrlChange(on);
  }, []);
  const open = useCallback((it) => { pushed.current = true; pushUrl(detailPath(it)); }, []);
  const close = useCallback(() => {
    if (pushed.current) { pushed.current = false; history.back(); return; }
    replaceUrl('/jadwal');
    setOpenId(null);
  }, []);
  const openItem = useMemo(() => (openId ? kimmy.find((i) => i.id === openId) || null : null), [openId, kimmy]);

  /* ----- daftar & turunan ----- */
  const upcoming = useMemo(() => kimmy.filter((i) => endOf(i) >= now), [kimmy, now]);
  const next = upcoming[0] || null;
  const monthKey = `${ym.y}-${p2(ym.m + 1)}`;
  const lists = useMemo(() => ({
    // Urutan kartu: tanggal TERBARU di kiri (paling awal di daftar), lalu menurun ke yang lebih lama.
    month: kimmy.filter((i) => monthKeyOf(i.startAt) === monthKey).reverse(),
    upcoming: [...upcoming].reverse(),
    past: kimmy.filter((i) => endOf(i) < now).reverse(),
  }), [kimmy, upcoming, monthKey, now]);
  const list = lists[filter];
  const loading = status === 'idle' || status === 'loading';

  const emptyText = filter === 'month'
    ? `Belum ada jadwal Kimmy di ${MONTHS_ID[ym.m]} ${ym.y}.`
    : filter === 'upcoming' ? 'Belum ada jadwal Kimmy yang akan datang.' : 'Belum ada riwayat show yang tersimpan.';

  return (
    <main className="sch">
      <div className="sch-in">
        <header className="sch-hero">
          <Reveal className="sch-hero-l">
            <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Jadwal · {KIMMY.fullName}</p>
            <h1><span>Jadwal</span> <em>Kimmy</em></h1>
            <p className="sch-lead">
              Semua theater show dan event yang melibatkan Kimmy akan ditampilkan disini.
            </p>
            <div className="sch-stats">
              <div><b>{upcoming.length}</b><span>Mendatang</span></div>
              <div><b>{kimmy.length}</b><span>Tersimpan</span></div>
            </div>
            <SyncPill status={status} error={error} syncedAt={syncedAt} count={kimmy.length} />
          </Reveal>
          <Reveal delay={120} className="sch-hero-r">
            <NextUp it={next} now={now} loading={loading && !kimmy.length} onOpen={open} />
          </Reveal>
        </header>

        <section className="sch-block" aria-label="Kalender jadwal">
          <Reveal className="cal sch-cal">
            <CalendarPanel items={items} onOpen={open} ym={ym} onYm={setYm} />
          </Reveal>
        </section>

        <section className="sch-block" aria-label="Daftar show dan event">
          <div className="sch-list-head">
            <div>
              <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Detail jadwal</p>
              <h2 className="sch-h2">Show <em>&amp; Event</em></h2>
            </div>
            <div className="sch-tabs" role="tablist" aria-label="Filter jadwal">
              {[
                ['month', `${MONTHS_ID[ym.m]}`],
                ['upcoming', 'Mendatang'],
                ['past', 'Selesai'],
              ].map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? 'on' : ''} onClick={() => setFilter(id)}>
                  {label}<em>{lists[id].length}</em>
                </button>
              ))}
            </div>
          </div>

          {list.length > 0 ? (
            <div className="sc-grid" key={`${filter}-${monthKey}`}>
              {list.map((it, i) => (
                <ShowCard key={it.id} it={it} i={i} st={statusOf(it, now)} rel={relativeDays(it, now)} onOpen={open} />
              ))}
            </div>
          ) : loading && !kimmy.length ? (
            <SkeletonCards />
          ) : (
            <div className="sch-empty">
              <VMark className="sch-empty-mark" mono />
              <h3>{emptyText}</h3>
              <p>
                Lineup theater biasanya baru diumumkan beberapa hari sebelum show. Jadwal Kimmy akan muncul di sini
                secara otomatis begitu lineup resmi keluar.
              </p>
            </div>
          )}
        </section>
      </div>

      <ShowDetail item={openItem} onClose={close} />
    </main>
  );
}
