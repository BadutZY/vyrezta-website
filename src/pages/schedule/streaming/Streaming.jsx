import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../../common/components/Icons';
import { VMark } from '../../../common/components/Logo';
import { Reveal } from '../../../common/components/Common';
import { usePresence, useScrollLockSoft } from '../../../common/hooks/hooks';
import { useNow } from '../schedule/js/schedule';
import { fmtCount, fmtElapsed, fmtViewers, loadHls, proxiedUrl, useLive, warmStream } from './js/live';
import { useReplay, fmtDuration } from './js/replay';
import { DEFAULT_LABEL, DEFAULT_PROFILE, DEFAULT_TARGETS, PLATFORMS, REPLAY_CHANNEL, REPLAY_PLAYLISTS, idnProfileUrl, showroomProfileUrl } from '../../../../shared/live.js';

const PLAT_ORDER = ['idn', 'showroom'];

/** Nama akun yang sedang dipantau, untuk teks di kartu. */
function targetLabel(meta) {
  const t = (meta && meta.targets) || DEFAULT_TARGETS;
  if (t.some((x) => x === '*' || /^(all|semua)$/i.test(x))) return 'Member JKT48';
  if (t.join('|') === DEFAULT_TARGETS.join('|')) return DEFAULT_LABEL;
  const cap = (s) => s.replace(/(^|[\s_-])(\w)/g, (m, a, b) => a + b.toUpperCase());
  return t.map(cap).join(', ');
}

/* ---------- jam & tanggal WIB ---------- */
const CLOCK = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const DATE = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtClock = (t) => CLOCK.format(t).replace(/\./g, ':');
const RDATE = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
const fmtReplayDate = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : RDATE.format(d); };

/* ============================================================
   Potongan kecil
   ============================================================ */
/** Ikon resmi IDN Live / Showroom (public/images/icons). */
function PlatformMark({ id, size = 'md' }) {
  const P = PLATFORMS[id];
  return (
    <span className={`st-mark ${id} ${size}`} aria-hidden="true">
      <img src={P.icon} alt="" width="160" height="160" decoding="async" draggable="false" />
    </span>
  );
}

function Cover({ item, className = '' }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [item && item.image]);
  const src = item && (item.image || item.avatar);
  if (!src || bad) return <span className={`st-cover st-ph ${className}`} aria-hidden="true"><VMark className="st-cover-mark" mono /></span>;
  return <img className={`st-cover ${className}`} src={src} alt="" loading="lazy" decoding="async" draggable="false" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

function Avatar({ item }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [item && item.avatar]);
  if (!item || !item.avatar || bad) return <span className="st-ava st-ph" aria-hidden="true">{String((item && item.name) || '?').charAt(0)}</span>;
  return <img className="st-ava" src={item.avatar} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

/** Tombol salin tautan dengan umpan balik "Tersalin". */
function CopyButton({ text, className = '' }) {
  const [ok, setOk] = useState(false);
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      setOk(true);
      clearTimeout(t.current);
      t.current = setTimeout(() => setOk(false), 1800);
    } catch (e) { /* abaikan */ }
  };
  return (
    <button type="button" className={`stc-ico ${ok ? 'ok' : ''} ${className}`} onClick={copy} aria-label={ok ? 'Tautan tersalin' : 'Salin tautan siaran'} title={ok ? 'Tersalin' : 'Salin tautan'}>
      <Icon name={ok ? 'check' : 'link'} size={18} stroke={2.4} />
      <span className="stc-tip" aria-hidden="true">{ok ? 'Tersalin' : 'Salin'}</span>
    </button>
  );
}

/* ============================================================
   Kartu profil (atas)
   ============================================================ */
/** Hanya angka yang benar-benar ada yang ditampilkan; yang kosong dihapus (tanpa "-"). */
function Stats({ rows }) {
  const list = rows.filter(([, value]) => value != null);
  if (!list.length) return null;
  return (
    <span className={`stm-stats n${list.length}`}>
      {list.map(([label, value]) => (
        <span className="stm-stat" key={label}>
          <b>{fmtCount(value)}</b>
          <small>{label}</small>
        </span>
      ))}
    </span>
  );
}

function ProfileCard({ profile, items, loading, now }) {
  const [badPhoto, setBadPhoto] = useState(false);
  const base = profile || {};
  // Judul kartu = nama panjang. Nama pendek dari data live hanya dipakai untuk pencocokan, bukan tampilan.
  const name = base.fullName || DEFAULT_PROFILE.fullName || base.name || DEFAULT_PROFILE.name;
  // Foto kartu atas selalu foto lokal dari folder public (bukan thumbnail live).
  // Thumbnail siaran hanya dipakai di kartu platform (bagian bawah) saat member live.
  const isLocal = (u) => typeof u === 'string' && u.startsWith('/') && !u.startsWith('//');
  const photo = (isLocal(base.photo) && base.photo) || DEFAULT_PROFILE.photo || null;
  useEffect(() => setBadPhoto(false), [photo]);

  const liveIdn = items.find((x) => x.platform === 'idn');
  const liveSr = items.find((x) => x.platform === 'showroom');
  const live = !!(liveIdn || liveSr);
  const idn = base.idn || {};
  const sr = base.showroom || {};
  const idnUrl = idn.url || idnProfileUrl(DEFAULT_PROFILE.idnUsername);
  const srUrl = sr.url || showroomProfileUrl(DEFAULT_PROFILE.showroomKey);

  const status = live
    ? `Sedang live di ${[liveIdn && 'IDN Live', liveSr && 'Showroom'].filter(Boolean).join(' dan ')}`
    : loading ? 'Memeriksa status siaran…' : 'Belum ada siaran saat ini';

  return (
    <Reveal className="stm-wrap">
      <section className={`stm ${live ? 'is-live' : ''}`} aria-label={`Profil ${name}`}>
        <span className="stm-glow" aria-hidden="true" />
        <div className="stm-photo">
          {photo && !badPhoto
            ? <img src={photo} alt={`Foto ${name}`} decoding="async" onError={() => setBadPhoto(true)} />
            : <span className="stm-ph" aria-hidden="true"><VMark className="stm-ph-mark" mono /></span>}
          <span className="stm-photo-shade" aria-hidden="true" />
          {live && <span className="st-livebadge sm stm-badge"><i />LIVE</span>}
        </div>

        <div className="stm-main">
          <p className="stm-eyebrow">{base.group || DEFAULT_PROFILE.group}</p>
          <h2 className="stm-name">{name}</h2>
          <p className={`stm-status ${live ? 'on' : loading ? 'wait' : ''}`}><i />{status}</p>

          <div className="stm-plats">
            <a className={`stm-plat idn ${liveIdn ? 'on' : ''}`} href={idnUrl} target="_blank" rel="noopener noreferrer" aria-label="Buka profil IDN Live">
              <span className="stm-plat-top"><PlatformMark id="idn" /><b>IDN Live</b>{liveIdn && <em>Live</em>}<Icon name="arrowUpRight" size={15} stroke={2.4} className="stm-plat-go" /></span>
              <Stats rows={[['Followers', idn.followers], ['Following', idn.following]]} />
            </a>
            <a className={`stm-plat showroom ${liveSr ? 'on' : ''}`} href={srUrl} target="_blank" rel="noopener noreferrer" aria-label="Buka profil Showroom">
              <span className="stm-plat-top"><PlatformMark id="showroom" /><b>Showroom</b>{liveSr && <em>Live</em>}<Icon name="arrowUpRight" size={15} stroke={2.4} className="stm-plat-go" /></span>
              <Stats rows={[['Followers', sr.followers], ['Room Level', sr.roomLevel]]} />
            </a>
          </div>

          <div className="stm-clock" role="group" aria-label="Waktu Indonesia Barat">
            <span className="stm-time"><Icon name="clock" size={16} stroke={2.4} />{fmtClock(now)}<small>WIB</small></span>
            <span className="stm-dot" aria-hidden="true" />
            <span className="stm-date">{DATE.format(now)}</span>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

/* ============================================================
   Kartu platform
   ============================================================ */
function PlatformCard({ platform, items, loading, label, now, onWatch, index, profile }) {
  const P = PLATFORMS[platform];
  const it = items[0] || null;
  const live = !!it;
  const canPlay = live && !!it.stream;
  const profUrl = (profile && profile[platform] && profile[platform].url) || P.home;
  const watchUrl = (it && it.watchUrl) || profUrl;

  // hangatkan hls.js + manifest begitu siaran terdeteksi, supaya tombol Tonton langsung memutar
  useEffect(() => { if (it) warmStream(it); }, [it && it.stream]);

  return (
    <Reveal delay={index * 120} className="st-card-wrap">
      <article className={`stc ${platform} ${live ? 'is-live' : 'is-off'}`} aria-label={`${P.name}: ${live ? 'sedang live' : 'belum live'}`}>
        <span className="stc-glow" aria-hidden="true" />

        <header className="stc-head">
          <PlatformMark id={platform} size="lg" />
          <div className="stc-brand">
            <small className="stc-kicker">Platform</small>
            <b>{P.name}</b>
          </div>
          <span className={`stc-chip ${live ? 'on' : loading ? 'wait' : 'off'}`}>
            <i />{live ? 'Sedang live' : loading ? 'Memeriksa…' : 'Offline'}
          </span>
        </header>

        {live ? (
          <div className="stc-stage live">
            <Cover item={it} className="stc-bg" />
            <Cover item={it} className="stc-fg" />
            <span className="stc-shade" aria-hidden="true" />
            <span className="st-livebadge"><i />LIVE</span>
            {it.viewers != null && <span className="stc-view" title="Penonton"><Icon name="eye" size={14} stroke={2.4} />{fmtViewers(it.viewers)}</span>}
            <div className="stc-who">
              <Avatar item={it} />
              <div>
                <b>{it.name}</b>
                <small>{P.name}</small>
              </div>
            </div>
          </div>
        ) : (
          <div className={`stc-rest ${loading ? 'wait' : ''}`}>
            <span className="stc-rest-sheen" aria-hidden="true" />
            <div className="stc-radar" aria-hidden="true">
              <i /><i /><i />
              <span><Icon name="radio" size={22} stroke={2.2} /></span>
            </div>
            <div className="stc-rest-t">
              <b>{loading ? 'Memeriksa status' : 'Belum live'}</b>
              <small>{loading ? 'Mohon tunggu sebentar' : `${label} sedang tidak siaran`}</small>
            </div>
            <div className="stc-wave" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
            </div>
          </div>
        )}

        <div className="stc-body">
          {live ? (
            <>
              <h3 className="stc-title">{it.title || `${it.name} sedang live di ${P.name}`}</h3>
              <ul className="stc-meta" aria-label="Info siaran">
                {it.startedAt && <li><Icon name="clock" size={14} stroke={2.4} /><span>Durasi</span><b>{fmtElapsed(it.startedAt, now)}</b></li>}
                {it.viewers != null && <li><Icon name="eye" size={14} stroke={2.4} /><span>Penonton</span><b>{fmtViewers(it.viewers)}</b></li>}
                <li><Icon name="radio" size={14} stroke={2.4} /><span>Kualitas</span><b>{canPlay ? 'HLS Auto' : 'Di platform'}</b></li>
              </ul>
              <div className="stc-actions">
                {canPlay ? (
                  <button type="button" className="stc-cta" onClick={() => onWatch(it)} onPointerEnter={() => warmStream(it)}>
                    <Icon name="play" size={16} />
                    <span>Tonton Live</span>
                  </button>
                ) : (
                  <a className="stc-cta" href={watchUrl} target="_blank" rel="noopener noreferrer">
                    <span>Tonton di {P.name}</span>
                    <Icon name="arrowUpRight" size={16} stroke={2.4} />
                  </a>
                )}
                {canPlay && (
                  <a className="stc-ico" href={watchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka di ${P.name}`} title={`Buka di ${P.name}`}>
                    <Icon name="arrowUpRight" size={18} stroke={2.4} />
                    <span className="stc-tip" aria-hidden="true">Buka</span>
                  </a>
                )}
                <CopyButton text={watchUrl} />
              </div>
            </>
          ) : (
            <div className="stc-actions">
              <a className="stc-ghost" href={profUrl} target="_blank" rel="noopener noreferrer">
                <span>Kunjungi Profil {P.name}</span>
                <span className="stc-ghost-ic"><Icon name="arrowUpRight" size={16} stroke={2.4} /></span>
              </a>
            </div>
          )}
        </div>
      </article>
    </Reveal>
  );
}

/* ============================================================
   Replay live (bagian bawah) — video terbaru dari playlist YouTube JKT48 Live
   ============================================================ */
function ReplayCard({ platform, video, loading, error, index, onRetry }) {
  const P = PLATFORMS[platform];
  const pl = REPLAY_PLAYLISTS[platform];
  const [play, setPlay] = useState(false);
  const [badImg, setBadImg] = useState(false);
  useEffect(() => { setPlay(false); setBadImg(false); }, [video && video.id]);

  const has = !!video;
  const embed = has && video.embeddable !== false;
  const date = has ? fmtReplayDate(video.publishedAt) : '';
  const dur = has ? fmtDuration(video.duration) : '';
  const Thumb = embed ? 'button' : 'a';
  const thumbProps = embed
    ? { type: 'button', onClick: () => setPlay(true), 'aria-label': `Putar replay: ${video.title}` }
    : has ? { href: video.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Buka di YouTube: ${video.title}` } : {};

  return (
    <Reveal delay={index * 120} className="st-card-wrap">
      <article className={`stc rp ${platform}`} aria-label={`Replay ${P.name}`}>
        <span className="stc-glow" aria-hidden="true" />

        <header className="stc-head">
          <PlatformMark id={platform} size="lg" />
          <div className="stc-brand">
            <small className="stc-kicker">Replay</small>
            <b>{P.name}</b>
          </div>
          <span className={`stc-chip ${has ? 'on' : loading ? 'wait' : 'off'}`}>
            <i />{has ? 'Terbaru' : loading ? 'Memuat…' : 'Kosong'}
          </span>
        </header>

        {has ? (
          <div className="rp-stage">
            {play && embed ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
                title={video.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <Thumb className="rp-thumb" {...thumbProps}>
                {!badImg && video.thumbnail
                  ? <img className="rp-img" src={video.thumbnail} alt="" loading="lazy" decoding="async" draggable="false" referrerPolicy="no-referrer" onError={() => setBadImg(true)} />
                  : <span className="st-cover st-ph" aria-hidden="true"><VMark className="st-cover-mark" mono /></span>}
                <span className="rp-shade" aria-hidden="true" />
                <span className="rp-tag">Replay</span>
                {dur && <span className="rp-dur">{dur}</span>}
              </Thumb>
            )}
          </div>
        ) : loading ? (
          <div className="rp-stage skel" aria-hidden="true"><span className="stc-rest-sheen" /></div>
        ) : (
          <div className="stc-rest">
            <span className="stc-rest-sheen" aria-hidden="true" />
            <div className="stc-radar" aria-hidden="true">
              <i /><i /><i />
              <span><Icon name="yt" size={22} stroke={2.2} /></span>
            </div>
            <div className="stc-rest-t">
              <b>{error ? 'Gagal memuat' : 'Belum ada replay'}</b>
              <small>{error || `Playlist ${P.name} belum berisi video`}</small>
            </div>
          </div>
        )}

        <div className="stc-body">
          {has ? (
            <>
              <h3 className="stc-title">{video.title}</h3>
              <ul className="stc-meta" aria-label="Info replay">
                {date && <li><Icon name="calendar" size={14} stroke={2.4} /><span>Tayang</span><b>{date}</b></li>}
                {dur && <li><Icon name="clock" size={14} stroke={2.4} /><span>Durasi</span><b>{dur}</b></li>}
                {video.views != null && <li><Icon name="eye" size={14} stroke={2.4} /><span>Ditonton</span><b>{fmtViewers(video.views)}</b></li>}
              </ul>
              <div className="stc-actions">
                {embed ? (
                  <button type="button" className="stc-cta" onClick={() => setPlay(true)} disabled={play}>
                    <Icon name="play" size={16} />
                    <span>{play ? 'Sedang diputar' : 'Putar Replay'}</span>
                  </button>
                ) : (
                  <a className="stc-cta" href={video.url} target="_blank" rel="noopener noreferrer">
                    <span>Tonton di YouTube</span>
                    <Icon name="arrowUpRight" size={16} stroke={2.4} />
                  </a>
                )}
                {embed && (
                  <a className="stc-ico" href={video.url} target="_blank" rel="noopener noreferrer" aria-label="Buka di YouTube" title="Buka di YouTube">
                    <Icon name="arrowUpRight" size={18} stroke={2.4} />
                    <span className="stc-tip" aria-hidden="true">Buka</span>
                  </a>
                )}
                <CopyButton text={video.url} />
              </div>
            </>
          ) : (
            <div className="stc-actions">
              {error && !loading && (
                <button type="button" className="stc-ico" onClick={onRetry} aria-label="Coba lagi" title="Coba lagi">
                  <Icon name="refresh" size={18} stroke={2.4} />
                </button>
              )}
              <a className="stc-ghost" href={pl.url} target="_blank" rel="noopener noreferrer">
                <span>Buka Playlist {P.name}</span>
                <span className="stc-ghost-ic"><Icon name="arrowUpRight" size={16} stroke={2.4} /></span>
              </a>
            </div>
          )}
          {has && (
            <a className="rp-more" href={pl.url} target="_blank" rel="noopener noreferrer">
              <span>Lihat semua replay {P.name}</span>
              <Icon name="arrowUpRight" size={14} stroke={2.4} />
            </a>
          )}
        </div>
      </article>
    </Reveal>
  );
}

function ReplaySection() {
  const { status, items, errors, error, refresh } = useReplay();
  const loading = status === 'idle' || status === 'loading';
  return (
    <section className="rp-sec" aria-label="Replay live">
      <Reveal className="rp-head">
        <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Replay · {REPLAY_CHANNEL}</p>
        <h2><span>Replay</span> <em>Live</em></h2>
        <p className="rp-lead">Video replay terbaru dari kanal YouTube {REPLAY_CHANNEL}. IDN Live di kiri, Showroom di kanan, dan otomatis berganti saat ada video baru.</p>
      </Reveal>
      <div className="st-grid rp-grid">
        {PLAT_ORDER.map((p, i) => (
          <ReplayCard
            key={p}
            platform={p}
            index={i}
            video={items[p]}
            loading={loading && !items[p]}
            error={items[p] ? null : errors[p] || (status === 'error' ? error : null)}
            onRetry={refresh}
          />
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   Pemutar live (modal)
   ============================================================ */
const IS_IOS = typeof navigator !== 'undefined' && /iP(hone|ad|od)/.test(navigator.userAgent);

function LivePlayer({ item, onClose }) {
  const P = PLATFORMS[item.platform];
  const frameRef = useRef(null);
  const vidRef = useRef(null);
  const hlsRef = useRef(null);
  const hideRef = useRef(0);
  const closeRef = useRef(null);

  const [srcIdx, setSrcIdx] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState('loading'); // loading | playing | buffering | error
  const [errText, setErrText] = useState('');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(1);
  const [levels, setLevels] = useState([]);
  const [level, setLevel] = useState(-1);
  const [menu, setMenu] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [fs, setFs] = useState(false);
  const [ctl, setCtl] = useState(true);
  const [atLive, setAtLive] = useState(true);
  const now = useNow(1000);

  const sources = useMemo(() => [proxiedUrl(item.stream)], [item.stream]);

  /* --- memasang stream --- */
  useEffect(() => {
    const v = vidRef.current;
    const src = sources[srcIdx];
    if (!v) return undefined;
    if (!src) { setPhase('error'); setErrText('Tidak ada sumber video untuk siaran ini.'); return undefined; }

    let dead = false;
    let hls = null;
    let timeout = 0;
    let netRetry = 0;
    let mediaRetry = 0;
    setPhase('loading');
    setErrText('');
    setLevels([]);
    setLevel(-1);

    const fail = (why) => {
      if (dead) return;
      clearTimeout(timeout);
      if (srcIdx + 1 < sources.length) { setSrcIdx(srcIdx + 1); return; }
      setPhase('error');
      setErrText(why || 'Siaran tidak bisa diputar.');
    };
    const start = () => {
      v.muted = false;
      const p = v.play();
      if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); }); // autoplay diblokir -> mulai tanpa suara
    };

    timeout = setTimeout(() => fail('Siaran terlalu lama dimuat. Mungkin live sudah berakhir.'), 15000);

    (async () => {
      let Hls = null;
      try { Hls = await loadHls(); } catch (e) { /* mungkin Safari: pakai HLS bawaan */ }
      if (dead) return;
      if (Hls && Hls.isSupported() && !IS_IOS) {
        // Setelan mulai-cepat: tidak menunggu terlalu banyak segmen (liveSyncDurationCount 2), lewati tes bandwidth awal,
        // dan ambil segmen pertama segera setelah playlist terbaca.
        hls = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30, liveSyncDurationCount: 2, testBandwidth: false, startFragPrefetch: true });
        hlsRef.current = hls;
        hls.on(Hls.Events.MANIFEST_PARSED, (e, d) => {
          const uniq = [...new Map((d.levels || []).map((l, i) => [l.height || i, { i, h: l.height || 0 }])).values()].sort((a, b) => b.h - a.h);
          setLevels(uniq.length > 1 ? uniq : []);
          start();
        });
        hls.on(Hls.Events.ERROR, (e, d) => {
          if (!d.fatal) return;
          if (d.type === Hls.ErrorTypes.NETWORK_ERROR && netRetry++ < 1) { hls.startLoad(); return; }
          if (d.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRetry++ < 2) { hls.recoverMediaError(); return; }
          hls.destroy();
          fail(d.details === 'manifestLoadError' || d.type === Hls.ErrorTypes.NETWORK_ERROR ? 'Tidak bisa memuat siaran (jaringan atau live sudah berakhir).' : 'Siaran tidak bisa diputar.');
        });
        hls.loadSource(src);
        hls.attachMedia(v);
      } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = src;
        v.onerror = () => fail('Tidak bisa memuat siaran (jaringan atau live sudah berakhir).');
        start();
      } else {
        fail('Browser ini belum mendukung pemutaran HLS.');
      }
    })();

    return () => {
      dead = true;
      clearTimeout(timeout);
      v.onerror = null;
      if (hls) { hls.destroy(); }
      hlsRef.current = null;
      v.removeAttribute('src');
      try { v.load(); } catch (e) { /* abaikan */ }
    };
  }, [sources, srcIdx, attempt]);

  /* --- event <video> --- */
  useEffect(() => {
    const v = vidRef.current;
    if (!v) return undefined;
    const on = {
      playing: () => { setPhase('playing'); },
      waiting: () => setPhase((p) => (p === 'error' ? p : 'buffering')),
      canplay: () => setPhase((p) => (p === 'buffering' || p === 'loading' ? (v.paused ? p : 'playing') : p)),
      play: () => setPaused(false),
      pause: () => setPaused(true),
      volumechange: () => { setMuted(v.muted); setVol(v.volume); },
      loadedmetadata: () => setPortrait(v.videoHeight > v.videoWidth * 1.05),
      resize: () => setPortrait(v.videoHeight > v.videoWidth * 1.05),
      timeupdate: () => {
        const end = v.seekable && v.seekable.length ? v.seekable.end(v.seekable.length - 1) : 0;
        setAtLive(!end || end - v.currentTime < 12);
      },
    };
    Object.entries(on).forEach(([k, f]) => v.addEventListener(k, f));
    return () => Object.entries(on).forEach(([k, f]) => v.removeEventListener(k, f));
  }, []);

  /* --- layar penuh --- */
  useEffect(() => {
    const onFs = () => setFs(!!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, []);

  const toggleFs = useCallback(() => {
    const f = frameRef.current;
    const v = vidRef.current;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else if (f && f.requestFullscreen) f.requestFullscreen().catch(() => {});
    else if (f && f.webkitRequestFullscreen) f.webkitRequestFullscreen();
    else if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone
  }, []);

  /* --- kontrol --- */
  const togglePlay = useCallback(() => {
    const v = vidRef.current;
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); if (hlsRef.current) hlsRef.current.startLoad(); } else v.pause();
  }, []);
  const toggleMute = useCallback(() => {
    const v = vidRef.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.volume === 0) v.volume = 0.7;
  }, []);
  const goLive = useCallback(() => {
    const v = vidRef.current;
    if (!v) return;
    const h = hlsRef.current;
    const end = v.seekable && v.seekable.length ? v.seekable.end(v.seekable.length - 1) : 0;
    if (h && h.liveSyncPosition) v.currentTime = h.liveSyncPosition;
    else if (end) v.currentTime = end - 0.5;
    v.play().catch(() => {});
  }, []);
  const setQuality = (i) => {
    setLevel(i);
    setMenu(false);
    if (hlsRef.current) hlsRef.current.currentLevel = i;
  };

  const poke = useCallback(() => {
    setCtl(true);
    clearTimeout(hideRef.current);
    hideRef.current = setTimeout(() => setCtl(false), 3200);
  }, []);
  useEffect(() => { poke(); return () => clearTimeout(hideRef.current); }, [poke]);

  /* --- keyboard, fokus --- */
  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current && closeRef.current.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') { if (!document.fullscreenElement) onClose(); return; }
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
      if (e.key === ' ' || e.key === 'k' || e.key === 'K') { e.preventDefault(); togglePlay(); poke(); }
      else if (e.key === 'm' || e.key === 'M') { toggleMute(); poke(); }
      else if (e.key === 'f' || e.key === 'F') { toggleFs(); }
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      if (document.fullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      prev && prev.focus && prev.focus({ preventScroll: true });
    };
    // eslint-disable-next-line
  }, []);

  const busy = phase === 'loading' || phase === 'buffering';
  return (
    <div className={`stp-wrap ${item.platform}`} role="dialog" aria-modal="true" aria-label={`Live ${item.name} di ${P.name}`}>
      <div className="stp-back" onClick={onClose} aria-hidden="true" />
      <div className={`stp ${portrait ? 'portrait' : ''}`}>
        <div className="stp-top">
          <PlatformMark id={item.platform} />
          <div className="stp-id">
            <b>{item.name}</b>
            <small>{item.title || `Live di ${P.name}`}</small>
          </div>
          <span className="st-livebadge sm"><i />LIVE</span>
          {item.viewers != null && <span className="stp-views" title="Penonton"><Icon name="eye" size={14} stroke={2.4} />{fmtViewers(item.viewers)}</span>}
          <button ref={closeRef} type="button" className="stp-x" onClick={onClose} aria-label="Tutup pemutar">
            <Icon name="close" size={18} stroke={2.6} />
          </button>
        </div>

        <div
          ref={frameRef}
          className={`stp-frame ${ctl || paused || phase === 'error' ? 'ctl' : ''} ${fs ? 'fs' : ''} ${phase === 'error' ? 'err' : ''}`}
          onPointerMove={poke}
          onPointerDown={poke}
          onMouseLeave={() => !paused && setCtl(false)}
        >
          {item.image && <img className="stp-poster" src={item.image} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
          <video ref={vidRef} className="stp-video" playsInline autoPlay onClick={togglePlay} onDoubleClick={toggleFs} />

          {busy && (
            <div className="stp-state" aria-live="polite">
              <span className="stp-spin" aria-hidden="true" />
              <small>{phase === 'loading' ? 'Menyambungkan ke siaran…' : 'Memuat…'}</small>
            </div>
          )}
          {phase === 'error' && (
            <div className="stp-state err" role="alert">
              <Icon name="radio" size={34} stroke={2} />
              <b>Siaran tidak bisa diputar</b>
              <small>{errText}</small>
              <div className="stp-state-act">
                <button type="button" className="stc-btn primary" onClick={() => { setSrcIdx(0); setAttempt((n) => n + 1); }}>
                  <span className="stc-btn-ic"><Icon name="refresh" size={16} /></span>Coba lagi
                </button>
              </div>
            </div>
          )}
          {phase === 'playing' && muted && (
            <button type="button" className="stp-unmute" onClick={toggleMute}>
              <Icon name="volumeOff" size={18} />Ketuk untuk menyalakan suara
            </button>
          )}
          {phase === 'playing' && paused && (
            <button type="button" className="stp-bigplay" onClick={togglePlay} aria-label="Putar"><Icon name="play" size={34} /></button>
          )}

          <div className="stp-bar">
            <button type="button" className="stp-b" onClick={togglePlay} aria-label={paused ? 'Putar' : 'Jeda'}><Icon name={paused ? 'play' : 'pause'} size={20} /></button>
            <button type="button" className={`stp-live ${atLive ? 'at' : ''}`} onClick={goLive} title="Kembali ke siaran langsung">
              <i />{atLive ? 'LIVE' : 'Ke live'}
            </button>
            <div className="stp-vol">
              <button type="button" className="stp-b" onClick={toggleMute} aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}><Icon name={muted || vol === 0 ? 'volumeOff' : 'volume'} size={20} /></button>
              <input
                type="range" min="0" max="1" step="0.02" value={muted ? 0 : vol} aria-label="Volume"
                onChange={(e) => { const v = vidRef.current; if (!v) return; const n = Number(e.target.value); v.volume = n; v.muted = n === 0; }}
                style={{ '--v': `${(muted ? 0 : vol) * 100}%` }}
              />
            </div>
            <span className="stp-time">{item.startedAt ? `Live ${fmtElapsed(item.startedAt, now)}` : ''}</span>
            <span className="stp-sp" />
            {levels.length > 1 && (
              <div className="stp-q">
                <button type="button" className="stp-b txt" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu">
                  <Icon name="sliders" size={18} />{level === -1 ? 'Auto' : `${(levels.find((l) => l.i === level) || {}).h || '?'}p`}
                </button>
                {menu && (
                  <div className="stp-menu" role="menu">
                    <button type="button" role="menuitemradio" aria-checked={level === -1} className={level === -1 ? 'on' : ''} onClick={() => setQuality(-1)}>Auto</button>
                    {levels.map((l) => (
                      <button key={l.i} type="button" role="menuitemradio" aria-checked={level === l.i} className={level === l.i ? 'on' : ''} onClick={() => setQuality(l.i)}>{l.h ? `${l.h}p` : `Level ${l.i + 1}`}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button type="button" className="stp-b" onClick={toggleFs} aria-label={fs ? 'Keluar layar penuh' : 'Layar penuh'}><Icon name={fs ? 'shrink' : 'expand'} size={19} /></button>
          </div>
        </div>

      </div>
    </div>
  );
}

function PlayerHost({ item, onClose }) {
  const [show, closing] = usePresence(!!item, 320);
  const last = useRef(item);
  if (item) last.current = item;
  useScrollLockSoft(!!item);
  if (!show || !last.current) return null;
  return createPortal(
    <div className={`stp-root ${closing ? 'closing' : ''}`}>
      <LivePlayer key={last.current.id} item={last.current} onClose={onClose} />
    </div>,
    document.body,
  );
}

/* ============================================================
   Halaman
   ============================================================ */
export default function Streaming() {
  const { status, items, meta, profile } = useLive();
  const now = useNow(1000);
  const [playing, setPlaying] = useState(null);
  const loading = status === 'idle' || status === 'loading';
  const label = (profile && profile.name) || targetLabel(meta);

  const byPlat = useMemo(() => {
    const m = { idn: [], showroom: [] };
    for (const it of items) if (m[it.platform]) m[it.platform].push(it);
    return m;
  }, [items]);

  const watch = useCallback((it) => setPlaying(it), []);
  const close = useCallback(() => setPlaying(null), []);

  // pasang hls.js lebih awal supaya klik "Tonton" tidak menunggu unduhan
  useEffect(() => { loadHls().catch(() => {}); }, []);

  return (
    <main className="st">
      <div className="st-in">
        <header className="st-hero">
          <Reveal className="st-hero-l">
            <p className="eyebrow"><VMark className="eyebrow-mark" /><i />Streaming · {label}</p>
            <h1><span>Live</span> <em>Streaming</em></h1>
          </Reveal>
        </header>

        <ProfileCard profile={profile} items={items} loading={loading} now={now} />

        <section className="st-grid" aria-label="Kartu streaming">
          {PLAT_ORDER.map((p, i) => (
            <PlatformCard key={p} platform={p} index={i} items={byPlat[p]} loading={loading} label={label} now={now} onWatch={watch} profile={profile} />
          ))}
        </section>

        <ReplaySection />
      </div>

      <PlayerHost item={playing} onClose={close} />
    </main>
  );
}