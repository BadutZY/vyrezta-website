import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon, { socialIcon } from '../../../common/components/Icons';
import { VMark } from '../../../common/components/Logo';
import { CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { kimmy as K } from './data/kimmy';
import { navigate, prefersReducedMotion, useCountUp, useDragScroll, useInView, usePresence, useScrollLockSoft } from '../../../common/hooks/hooks';
import { getYouTubeId, useYouTubeMeta } from '../../../common/hooks/youtube';
import { debutVideo, featuredVideos } from './data/kimmyVideos';
import { socialPlatforms, socialPosts } from './data/kimmySocial';
import { useKimmySocial } from './js/social';

/* ---------- util kecil ---------- */

/** Foto, atau ilustrasi pengganti (gradasi + lambang) bila path kosong. */
export function Photo({ src, alt = '', tone = 0, className = '', pos }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  if (src && !broken) return <img className={`ph-img ${className}`} src={src} alt={alt} loading="lazy" draggable="false" style={pos ? { objectPosition: pos } : undefined} onError={() => setBroken(true)} />;
  return (
    <div className={`ph ph-${tone % 4} ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <VMark className="ph-mark" mono />
    </div>
  );
}

/** Garis kontur topografi halus di latar profil (dibangkitkan, tanpa aset gambar). */
export function Topo() {
  const paths = useMemo(() => {
    const out = [];
    const cx = 1050, cy = 360;
    for (let k = 0; k < 14; k++) {
      const base = 60 + k * 58;
      let d = '';
      const N = 60;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const w = 1 + 0.15 * Math.sin(a * 3 + k * 0.7) + 0.08 * Math.sin(a * 5 - k) + 0.05 * Math.cos(a * 2 + k);
        const r = base * w;
        d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r * 1.4).toFixed(1) + ' ' + (cy + Math.sin(a) * r * 0.95).toFixed(1);
      }
      out.push(d + 'Z');
    }
    return out;
  }, []);
  return (
    <svg className="ab-topo" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

function Eyebrow({ children }) {
  return <p className="ab-eyebrow"><VMark className="eyebrow-mark" /><i />{children}</p>;
}

/* ================= PROFIL / HERO ================= */
function ProfileHero() {
  const [following, setFollowing] = useState(() => {
    try { return localStorage.getItem('vyrezta-follow-kimmy') === '1'; } catch (e) { return false; }
  });
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [audioBad, setAudioBad] = useState(false); // file mp3 belum ada / gagal dimuat
  const audioRef = useRef(null);

  const follow = () => {
    const n = !following;
    setFollowing(n);
    try { localStorage.setItem('vyrezta-follow-kimmy', n ? '1' : '0'); } catch (e) {}
  };
  const hasAudio = !!K.jikoshoukai.audio && !audioBad;
  const play = () => {
    const a = audioRef.current;
    if (!hasAudio || !a) {
      // Belum ada mp3: hanya animasi singkat agar tombol tetap terasa hidup.
      setPlaying(true);
      setTimeout(() => setPlaying(false), 2600);
      return;
    }
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  };
  const seek = (e) => {
    const a = audioRef.current;
    const v = Number(e.target.value);
    if (a) a.currentTime = v;
    setTime(v);
  };
  const fmt = (n) => {
    if (!Number.isFinite(n) || n < 0) return '0:00';
    const m = Math.floor(n / 60);
    const sec = Math.floor(n % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const J = K.jikoshoukai;
  return (
    <section className="ab-hero" id="profil">
      <Topo />
      <div className="ab-wrap ab-hero-grid">
        <div className="ab-hero-l">
          <p className="ab-eyebrow ab-in" style={{ '--d': '0ms' }}><VMark className="eyebrow-mark" /><i />{K.eyebrow}</p>

          <div className="ab-namerow ab-in" style={{ '--d': '80ms' }}>
            <h1 className="ab-name">{K.name}</h1>
            <button className={`ab-follow ${following ? 'on' : ''}`} onClick={follow} aria-pressed={following}>
              <Icon name={following ? 'check' : 'plus'} size={13} stroke={3} />{following ? 'Following' : 'Follow'}
            </button>
          </div>
          <p className="ab-sub ab-in" style={{ '--d': '160ms' }}>{K.subName}</p>

          <dl className="ab-info ab-in" style={{ '--d': '240ms' }}>
            {K.info.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>

          <div className={`ab-jiko ab-in ${playing ? 'playing' : ''} ${hasAudio ? 'has-audio' : ''}`} style={{ '--d': '320ms' }}>
            <div className="ab-jiko-btn">
              <span>{J.kicker}</span>
              <button onClick={play} aria-label={playing ? 'Jeda perkenalan' : 'Putar perkenalan'}>
                <Icon name={playing ? 'pause' : 'play'} size={16} />
              </button>
            </div>
            <div className="ab-jiko-tx">
              <p>
                {J.lines.map((l, i) => (
                  <span key={i} className={i === J.accentLine ? 'acc' : ''}>{l}<br /></span>
                ))}
              </p>
              {hasAudio && (
                <div className="ab-jiko-bar">
                  <time>{fmt(time)}</time>
                  <input
                    type="range" min="0" max={dur || 0} step="0.01" value={Math.min(time, dur || 0)} onChange={seek}
                    style={{ '--p': `${dur ? (time / dur) * 100 : 0}%` }} aria-label="Posisi audio perkenalan"
                  />
                  <time>{fmt(dur)}</time>
                </div>
              )}
            </div>
            {K.jikoshoukai.audio && (
              <audio
                ref={audioRef} src={K.jikoshoukai.audio} preload="metadata"
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                onEnded={() => { setPlaying(false); setTime(0); }}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
                onDurationChange={(e) => setDur(e.currentTarget.duration)}
                onError={() => { setAudioBad(true); setPlaying(false); }}
              />
            )}
          </div>

          <div className="ab-in" style={{ '--d': '400ms' }}>
            <p className="ab-mini">{K.name[0] + K.name.slice(1).toLowerCase()}'s social media</p>
            <div className="ab-soc">
              {K.socials.map((s) => (
                <a key={s.id} href={s.href} className={s.img ? 'img' : ''} aria-label={s.label} title={s.label} target="_blank" rel="noreferrer">
                  {s.img ? <img src={s.img} alt="" draggable="false" /> : <Icon name={socialIcon[s.id]} size={16} />}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="ab-hero-r ab-in" style={{ '--d': '200ms' }}>
          <figure className="ab-photo">
            <Photo src={K.photo} alt={K.name} tone={0} />
            <span className="ab-photo-tag"><i />Team VYRÉZTA</span>
          </figure>
          <div className="ab-thumbs">
            {K.thumbs.map((t, i) => (
              <div key={i} className="ab-thumb"><Photo src={t} alt={`${K.name} ${i + 1}`} tone={i + 1} /></div>
            ))}
          </div>
          <p className="ab-gal">See <a href="/gallery" onClick={(e) => { e.preventDefault(); navigate('gallery'); }}>galleries</a> for more!</p>
        </div>
      </div>
    </section>
  );
}

/* ================= PROFIL + HASHTAG ================= */
function FactsAndTags() {
  return (
    <section className="ab-sec ab-facts">
      <div className="ab-wrap ab-facts-grid">
        <Reveal className="ab-card">
          <h3 className="ab-card-t"><Icon name="users" size={13} />Profil {K.name[0] + K.name.slice(1).toLowerCase()}</h3>
          <div className="ab-facts-list">
            {K.profile.map((f) => (
              <div key={f.label} className="ab-fact">
                <span className="ab-fact-ic"><Icon name={f.icon} size={15} /></span>
                <span className="ab-fact-tx">
                  <small>{f.label}</small>
                  {f.swatches ? (
                    <span className="ab-sw">{f.swatches.map((c) => <i key={c} style={{ background: c }} />)}</span>
                  ) : (
                    <b className={f.link ? 'lnk' : ''}>{f.value}</b>
                  )}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="ab-card ab-tags" delay={120}>
          <h3 className="ab-card-t"><Icon name="hash" size={13} />Official Hashtags</h3>
          <ul>
            {K.hashtags.map(([when, tag]) => (
              <li key={tag}>
                <span>{when}</span>
                <a href={`https://x.com/hashtag/${tag.slice(1)}`} target="_blank" rel="noreferrer">{tag}</a>
              </li>
            ))}
          </ul>
          <div className="ab-pm">
            <span className="ab-pm-av"><VMark mono /></span>
            <span><small>{K.personalMessage.label}</small><a href={`https://x.com/hashtag/${K.personalMessage.tag.slice(1)}`} target="_blank" rel="noreferrer">{K.personalMessage.tag}</a></span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= VIDEO DEBUT ================= */
/* Data: src/pages/about/kimmy/data/kimmyVideos.js. Judul & thumbnail diambil otomatis dari YouTube. */
function VideoFrame({ id, title, className = '' }) {
  const [on, setOn] = useState(false);
  const [thumb, setThumb] = useState('maxresdefault');
  return (
    <div className={`ab-vf ${className}`}>
      {on && id ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button className="ab-vf-poster" onClick={() => id && setOn(true)} aria-label={`Putar ${title}`}>
          {id ? (
            <img
              src={`https://i.ytimg.com/vi/${id}/${thumb}.jpg`}
              alt=""
              loading="lazy"
              onLoad={(e) => { if (thumb === 'maxresdefault' && e.currentTarget.naturalWidth <= 120) setThumb('hqdefault'); }}
              onError={() => setThumb('hqdefault')}
            />
          ) : (
            <div className="ab-vf-art"><VMark className="ab-vf-mark" /><b>{K.name}</b></div>
          )}
          <span className="ab-vf-play"><Icon name="play" size={26} /></span>
        </button>
      )}
    </div>
  );
}

function DebutVideo() {
  const id = useMemo(() => getYouTubeId(debutVideo), []);
  const meta = useYouTubeMeta(id ? [id] : []);
  const m = (id && meta[id]) || {};
  const title = m.title || K.debutVideo.title;
  return (
    <section className="ab-sec ab-debut" id="video-debut">
      <div className="ab-wrap">
        <SectionHead eyebrow="Debut" title={K.debutVideo.title.split(' ')[0]} accent={K.debutVideo.title.split(' ').slice(1).join(' ')} ghost="DEBUT" />
        <Reveal>
          <VideoFrame id={id} title={title} />
          {id && (
            <p className="ab-vf-cap">
              <span><Icon name="yt" size={13} />YouTube{m.date ? ` · ${m.date}` : ''}</span>
              <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">{m.title || 'Tonton di YouTube'}</a>
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ================= KABESHA JOURNEY ================= */
/** Efek api: lidah api di dasar foto + percikan bara yang naik. Murni CSS. */
const EMBERS = 14;
function FireFx() {
  return (
    <span className="fire-fx" aria-hidden="true">
      <span className="fire-glow" />
      <span className="fire-tongues"><i /><i /><i /><i /><i /></span>
      <span className="fire-embers">
        {Array.from({ length: EMBERS }, (_, n) => (
          <i key={n} style={{ '--x': `${(n * 37 + 11) % 100}%`, '--s': `${3 + (n % 4)}px`, '--d': `${(n * 0.55) % 5}s`, '--t': `${3.6 + (n % 5) * 0.8}s`, '--dx': `${((n % 5) - 2) * 9}px` }} />
        ))}
      </span>
    </span>
  );
}

function Journey() {
  return (
    <section className="ab-sec" id="journey">
      <div className="ab-wrap">
        <SectionHead eyebrow="Perjalanan" title={`${K.name[0] + K.name.slice(1).toLowerCase()}'s`} accent="Journey" ghost="JOURNEY"
          desc="Alur jejak visual dan evolusi Kimmy dari awal hingga hari ini." />
        <div className="ab-jr">
          <div className="ab-jr-rail" aria-hidden="true">
            {K.journey.map((j, i) => (
              <span key={j.year}><b>{String(i + 1).padStart(2, '0')}</b>{j.year}</span>
            ))}
          </div>
          <div className="ab-jr-cards">
            {K.journey.map((j, i) => (
              <Reveal key={j.year} as="article" delay={i * 120} className={`ab-jr-card c${i} ${j.highlight ? 'hl' : ''} ${j.fire ? 'fire' : ''}`}>
                <div className="ab-jr-ph">
                  <Photo src={j.photo} alt={j.title} tone={i} />
                  {j.fire && <FireFx />}
                  <span className="ab-jr-badge">{j.badgeTop && <small>{j.badgeTop}</small>}{j.badge}</span>
                </div>
                <div className="ab-jr-tx">
                  <small>{j.year}</small>
                  <h4>{j.title}</h4>
                  <p>{j.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= JEJAK PANGGUNG ================= */
function Stat({ s, run }) {
  const v = useCountUp(s.value, run);
  return (
    <div className="ab-stat">
      <Icon name={s.icon} size={14} />
      <b>{v}</b>
      <small>{s.label}</small>
    </div>
  );
}

function Stage() {
  const [ref, inView] = useInView();
  return (
    <section className="ab-sec" id="panggung">
      <div className="ab-wrap">
        <SectionHead eyebrow="Setlist & statistik" title="Jejak" accent="Panggung" ghost="PANGGUNG" />
        <div className="ab-pins">
          {K.stage.setlists.map((s, i) => (
            <Reveal key={s.title} delay={(i % 5) * 70} className="ab-pin" style={{ '--r': `${[-1.6, 1.2, -0.8, 1.8, -1.2][i % 5]}deg` }}>
              <span className="pin" aria-hidden="true" />
              <div className="ab-pin-ph">
                <Photo src={s.photo} alt={s.photo ? s.title : ''} tone={i} />
                <small>{String(i + 1).padStart(2, '0')}</small>
              </div>
              <h4>{s.title}</h4>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= SOCIAL MEDIA ================= */
/* OTOMATIS: postingan terbaru Kimmy di X & TikTok dari JKT48 Connect (src/pages/about/kimmy/js/social.js -> /api/sosmed).
   Cadangan manual bila data otomatis belum ada: src/pages/about/kimmy/data/kimmySocial.js. */
function useThemeAttr() {
  const [t, setT] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');
  useEffect(() => {
    const mo = new MutationObserver(() => setT(document.documentElement.getAttribute('data-theme') || 'light'));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return t;
}

/** Ubah link postingan menjadi alamat iframe embed resmi (X, TikTok). */
function embedSrc(platform, url, theme) {
  const u = String(url || '').trim();
  if (!u) return '';
  if (platform === 'x') {
    const id = (u.match(/status(?:es)?\/(\d+)/) || [])[1];
    return id ? `https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=${theme}&dnt=true&lang=id` : '';
  }
  if (platform === 'tiktok') {
    // Pemutar resmi TikTok: video murni 9:16, tanpa kotak embed yang sempit.
    const id = (u.match(/video\/(\d+)/) || [])[1];
    return id ? `https://www.tiktok.com/player/v1/${id}?music_info=1&description=1&rel=0&loop=0` : '';
  }
  return '';
}

const SOC_ICON = { x: 'x', tiktok: 'tiktok' };

/** Tinggi kartu mengikuti isi embed. X mengirim tinggi aslinya lewat postMessage. */
function useEmbedHeight(frameRef, platform, src, enabled) {
  const [h, setH] = useState(0);
  // Postingan berganti -> lupakan tinggi lama (selama iframe dilepas/dipasang ulang saat scroll, tinggi dipertahankan agar tidak melompat).
  useEffect(() => { setH(0); }, [src]);
  useEffect(() => {
    if (!enabled) return undefined;
    const on = (e) => {
      const f = frameRef.current;
      if (!f || e.source !== f.contentWindow) return;
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
      if (!d || typeof d !== 'object') return;
      if (platform === 'x') {
        const m = d['twttr.embed'];
        if (m && m.method === 'twttr.private.resize' && m.params && m.params[0] && m.params[0].height) setH(Math.ceil(m.params[0].height));
      }
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [enabled, frameRef, platform]);
  return h;
}

/** True hanya selama elemen berada di (dekat) layar. Dipakai agar iframe embed berat tidak terus hidup saat sudah di-scroll jauh. */
function useNearViewport(ref, margin = '300px 0px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/** "5 mnt lalu", "3 jam lalu", "2 hari lalu", atau tanggal bila sudah lebih dari sebulan. */
function agoLabel(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} mnt lalu`;
  if (s < 86400) return `${Math.round(s / 3600)} jam lalu`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} hari lalu`;
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(t));
}

function SocialEmbed({ post, theme }) {
  // `embeddable === false` = server sudah memastikan video ini tidak bisa diputar (dihapus / privat / embed dimatikan).
  const [failed, setFailed] = useState(false);
  const blocked = post.embeddable === false || failed;
  const src = blocked ? '' : embedSrc(post.platform, post.url, theme);
  const hasHtml = !!(post.html && post.html.trim());
  const frame = useRef(null);
  const body = useRef(null);
  // Iframe X/TikTok (video, banyak script) hanya dipasang saat dekat layar dan DILEPAS saat jauh,
  // supaya tidak membebani browser ketika pengguna berada di bagian lain halaman (mis. modal Milestone).
  const live = useNearViewport(body);
  useEffect(() => { setFailed(false); }, [post.url]);
  // Pemutar TikTok mengirim pesan error lewat postMessage; bila terjadi, ganti dengan kartu "Buka di TikTok".
  useEffect(() => {
    if (post.platform !== 'tiktok' || !src || !live) return undefined;
    const on = (e) => {
      const f = frame.current;
      if (!f || e.source !== f.contentWindow) return;
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
      if (d && typeof d === 'object' && d['x-tiktok-player'] && /error/i.test(String(d.type || ''))) setFailed(true);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [post.platform, src, live]);
  const resizable = post.platform === 'x';
  const autoH = useEmbedHeight(frame, post.platform, src, resizable && !!src && live);
  // X: tinggi mengikuti isi embed (pakai 9:16 sampai ukuran asli diterima). TikTok: selalu 9:16.
  const fit = resizable && src && autoH;
  const placeholder = (
    <div className="ab-soc-empty">
      <Icon name={SOC_ICON[post.platform] || 'x'} size={26} />
      <b>{post.label}</b>
    </div>
  );
  return (
    <div ref={body} className={`ab-soc-body ${post.platform} ${fit ? 'fit' : ''}`} style={fit ? { '--h': `${autoH}px` } : undefined}>
      {src ? (
        live ? (
          <iframe ref={frame} key={src} src={src} title={`${post.label} Kimmy`} scrolling="no" allow="encrypted-media; fullscreen; autoplay" allowFullScreen />
        ) : placeholder
      ) : hasHtml ? (
        live ? (
          <iframe key={post.html} title={`${post.label} Kimmy`} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            srcDoc={`<!doctype html><html><body style="margin:0;display:flex;justify-content:center;background:transparent">${post.html}</body></html>`} />
        ) : placeholder
      ) : post.url ? (
        /* Link postingan ada tetapi bentuknya tidak bisa di-embed: kartu ringkas dari data API. */
        <a className={`ab-soc-link ${post.platform}`} href={post.url} target="_blank" rel="noopener noreferrer">
          {post.thumb && <img src={post.thumb} alt="" loading="lazy" draggable="false" />}
          {post.platform === 'tiktok' && post.thumb && <i className="ab-soc-play" aria-hidden="true"><Icon name="play" size={22} /></i>}
          {post.platform !== 'tiktok' && post.text && <p>{post.text}</p>}
          <span>{post.platform === 'tiktok' ? 'Tonton di TikTok' : 'Buka postingan'}<Icon name="arrow" size={12} /></span>
        </a>
      ) : (
        <div className="ab-soc-empty">
          <Icon name={SOC_ICON[post.platform] || 'x'} size={26} />
          <b>{post.label}</b>
          <small>Belum ada postingan</small>
        </div>
      )}
    </div>
  );
}

function Social() {
  const theme = useThemeAttr();
  const { posts } = useKimmySocial();
  // Satu kartu per platform: postingan terbaru dari API; bila belum ada, cadangan manual (kimmySocial.js).
  const cards = useMemo(() => socialPlatforms.map(({ platform, label }) => {
    const manual = socialPosts.find((p) => p.platform === platform) || {};
    const auto = posts[platform];
    return auto
      ? { platform, label, auto: true, url: auto.url, text: auto.text, thumb: auto.thumb, createdAt: auto.createdAt, embeddable: auto.embeddable, html: '' }
      : { platform, label, url: manual.url || '', html: manual.html || '' };
  }), [posts]);
  return (
    <section className="ab-sec" id="updates">
      <div className="ab-wrap">
        <SectionHead eyebrow="Kimmy's" title="Social" accent="Media" ghost="SOCIAL" />
        <div className="ab-socs">
          {cards.map((p, i) => (
            <Reveal key={p.platform} delay={i * 90} className={`ab-soc-card ${p.platform}`}>
              <div className="ab-soc-h">
                <span className="ab-soc-badge"><Icon name={SOC_ICON[p.platform] || 'x'} size={16} /></span>
                <span className="ab-soc-ttl">
                  <b>{p.label}</b>
                  {p.createdAt && agoLabel(p.createdAt)
                    ? <time className="ab-soc-t" dateTime={p.createdAt}>{agoLabel(p.createdAt)}</time>
                    : <span className="ab-soc-t">{p.auto ? 'Postingan terbaru' : 'Postingan'}</span>}
                </span>
                {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">Buka<Icon name="arrow" size={12} /></a>}
              </div>
              <SocialEmbed post={p} theme={theme} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= FEATURED VIDEOS ================= */
/* Data: src/pages/about/kimmy/data/kimmyVideos.js. Judul, thumbnail, tanggal & durasi otomatis dari YouTube (cara kerjanya sama dengan Home). */
function Featured() {
  const { ref, scrollBy, bind } = useDragScroll();
  const items = useMemo(
    () => featuredVideos
      .map((v) => (typeof v === 'string' ? { url: v } : v))
      .map((v) => ({ ...v, id: getYouTubeId(v.url) }))
      .filter((v) => v.id),
    []
  );
  const meta = useYouTubeMeta(items.map((v) => v.id));
  const [playing, setPlaying] = useState(null);

  return (
    <section className="ab-sec ab-wide" id="videos">
      <div className="ab-wrap">
        <SectionHead eyebrow="YouTube" title="Featured" accent="Videos" ghost="VIDEOS" row
          desc="Ikuti keseruan, vlog, show practice, serta momen terbaik Kimmy.">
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

/* ================= MILESTONE (jalur peta organik + kartu yang "terbuka" saat titik tiba) ================= */
const TILT = [-3, 2.5, -1.5, 3.2, -2.4, 1.6];

/** Foto di modal: tampil utuh sesuai rasio aslinya (tidak dipotong); bingkai polaroid mengikuti ukuran foto. */
function LightboxPhoto({ src, alt, tone }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="lb-photo" src={src} alt={alt} decoding="async" fetchpriority="high" draggable="false" onError={() => setBroken(true)} />;
  return <div className="lb-img"><Photo tone={tone} alt={alt} /></div>;
}

/** Siapkan (unduh + decode) foto modal sebelum dibuka, supaya saat modal muncul tidak ada kerja berat di main thread. */
const warmed = new Set();
function warmPhoto(src) {
  if (!src || warmed.has(src) || typeof Image === 'undefined') return;
  warmed.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  if (img.decode) img.decode().catch(() => {});
}

function Polaroid({ m, i, onOpen }) {
  return (
    <button className="pol" style={{ '--t': `${TILT[i % TILT.length]}deg` }} onClick={() => onOpen(m)} onPointerEnter={() => warmPhoto(m.photo)} onFocus={() => warmPhoto(m.photo)} aria-label={`Lihat foto polaroid: ${m.title}`}>
      <span className="pol-img"><Photo src={m.photo} alt="" tone={i} pos={m.pos} /></span>
      <span className="pol-cap">{m.polaroid}</span>
    </button>
  );
}

/* ---------- geometri jalur ---------- */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Pengacak dengan seed tetap, supaya bentuk jalur selalu sama (tidak berubah saat resize/refresh). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Titik-titik "belokan" acak di antara dua kartu (nilai relatif, diskalakan saat diukur). */
function makeWander(segments, perSeg = 3) {
  const rnd = mulberry32(20251017);
  let sign = 1;
  return Array.from({ length: segments }, () => {
    sign = rnd() < 0.8 ? -sign : sign; // umumnya bergantian arah, sesekali lanjut searah
    return Array.from({ length: perSeg }, (_, k) => ({
      t: clamp((k + 0.5 + (rnd() - 0.5) * 0.55) / perSeg, 0.08, 0.92),
      a: (k % 2 ? -1 : 1) * sign * (0.35 + rnd() * 0.65),
      j: (rnd() - 0.5) * 2,
    }));
  });
}

/**
 * Bangun jalur halus (Catmull-Rom -> Bezier) yang melewati setiap titik kartu
 * dan beberapa titik belokan acak di antaranya. Nilai y selalu naik (monoton),
 * jadi posisi scroll bisa dipetakan langsung ke posisi di jalur.
 */
function buildRoute(anchors, wander, { band, amp }) {
  const pts = [anchors[0]];
  const anchorIdx = [0];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [xa, ya] = anchors[i];
    const [xb, yb] = anchors[i + 1];
    for (const w of wander[i % wander.length]) {
      const e = w.t * w.t * (3 - 2 * w.t);
      const x = xa + (xb - xa) * e + Math.sin(Math.PI * w.t) * w.a * amp + w.j * amp * 0.22;
      pts.push([clamp(x, band[0], band[1]), ya + (yb - ya) * w.t]);
    }
    pts.push(anchors[i + 1]);
    anchorIdx.push(pts.length - 1);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1y = clamp(p1[1] + (p2[1] - p0[1]) / 6, p1[1], p2[1]);
    const c2y = clamp(p2[1] - (p3[1] - p1[1]) / 6, p1[1], p2[1]);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/** Tabel sampel jalur (panjang, x, y) untuk pencarian cepat tanpa memanggil DOM tiap frame. */
function sampleRoute(pathEl, step = 4) {
  const total = pathEl.getTotalLength();
  const n = Math.max(2, Math.ceil(total / step));
  const ls = new Float32Array(n + 1);
  const xs = new Float32Array(n + 1);
  const ys = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const l = Math.min(total, (i * total) / n);
    const p = pathEl.getPointAtLength(l);
    ls[i] = l; xs[i] = p.x; ys[i] = p.y;
  }
  return { ls, xs, ys, total, n };
}

function lowerBound(arr, v, n) {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < v) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/** Panjang jalur pada ketinggian y tertentu. */
function lenAtY(T, y) {
  if (y <= T.ys[0]) return 0;
  if (y >= T.ys[T.n]) return T.total;
  const i = lowerBound(T.ys, y, T.n);
  const y0 = T.ys[i - 1], y1 = T.ys[i];
  const k = y1 > y0 ? (y - y0) / (y1 - y0) : 0;
  return T.ls[i - 1] + (T.ls[i] - T.ls[i - 1]) * k;
}

/** Titik (x, y) pada panjang jalur tertentu. */
function pointAtLen(T, l) {
  const i = clamp(lowerBound(T.ls, l, T.n), 1, T.n);
  const l0 = T.ls[i - 1], l1 = T.ls[i];
  const k = l1 > l0 ? clamp((l - l0) / (l1 - l0), 0, 1) : 0;
  return [T.xs[i - 1] + (T.xs[i] - T.xs[i - 1]) * k, T.ys[i - 1] + (T.ys[i] - T.ys[i - 1]) * k];
}

function Milestone() {
  const wrapRef = useRef(null);
  const dots = useRef([]);
  const yearEls = useRef([]);
  const ghostRef = useRef(null);
  const drawnRef = useRef(null); // jendela garis merah: digeser lewat transform (compositor), tanpa layout/paint per frame
  const drawnInRef = useRef(null); // isi garis merah: digeser berlawanan arah agar tetap sejajar dengan jalur
  const heightRef = useRef(0); // tinggi total jalur (px)
  const sigRef = useRef('');
  const travRef = useRef(null);
  const table = useRef(null); // { ls, xs, ys, total, n, dotLen[], yearLen[] }
  const anim = useRef({ cur: 0, target: 0 });
  const kickRef = useRef(() => {});

  const [geo, setGeo] = useState({ d: '', w: 0, h: 0, yearYs: [] });
  const [reached, setReached] = useState(0); // berapa titik yang sudah dilewati penjelajah
  const [yearsOn, setYearsOn] = useState(0); // berapa judul tahun yang sudah tampil
  const [box, setBox] = useState(null);
  const [boxShown, boxClosing] = usePresence(!!box, 300);
  const lastBox = useRef(box);
  if (box) lastBox.current = box;
  const bx = box || lastBox.current;
  useScrollLockSoft(boxShown);

  // Selama modal terbuka, semua animasi latar (marquee, api, ping, dll.) dijeda lewat CSS (html.lb-open).
  // Ini mencegah browser menghitung ulang puluhan animasi di belakang modal setiap frame.
  useEffect(() => {
    if (!boxShown) return undefined;
    const root = document.documentElement;
    root.classList.add('lb-open');
    return () => root.classList.remove('lb-open');
  }, [boxShown]);

  const years = useMemo(() => {
    const g = [];
    let idx = 0;
    K.milestones.forEach((m) => {
      let y = g.find((x) => x.year === m.year);
      if (!y) { y = { year: m.year, items: [] }; g.push(y); }
      y.items.push({ ...m, n: ++idx });
    });
    return g;
  }, []);
  const total = K.milestones.length;
  const wander = useMemo(() => makeWander(total + 1), [total]);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const pts = dots.current.slice(0, total + 1).filter(Boolean).map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - wr.left + r.width / 2, r.top - wr.top + r.height / 2];
    });
    if (pts.length < 2) return;
    const mobile = innerWidth <= 760;
    const W = wr.width;
    const band = mobile ? [5, 27] : [W * 0.4, W * 0.78];
    const amp = mobile ? 6 : clamp(W * 0.05, 16, 62);
    const start = [pts[0][0], 0];
    // Ukuran tidak berubah (mis. bilah alamat HP naik/turun saat scroll) -> jangan bangun ulang jalur.
    const sig = [mobile ? 1 : 0, W | 0, wr.height | 0, ...pts.map((p) => `${p[0] | 0},${p[1] | 0}`)].join('|');
    if (sig === sigRef.current) return;
    sigRef.current = sig;
    const d = buildRoute([start, ...pts], wander, { band, amp });
    const yearYs = yearEls.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return r.top - wr.top + r.height / 2;
    });
    setGeo({ d, w: W, h: wr.height, yearYs, dotYs: pts.map((p) => p[1]) });
  }, [wander, total]);

  useLayoutEffect(() => {
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(wrapRef.current);
    document.fonts?.ready.then(measure);
    const t = setTimeout(measure, 600);
    return () => { ro?.disconnect(); clearTimeout(t); };
  }, [measure]);

  // Sampling jalur setiap kali bentuknya berubah
  useLayoutEffect(() => {
    const p = ghostRef.current;
    if (!p || !geo.d) return;
    const T = sampleRoute(p);
    T.dotLen = (geo.dotYs || []).map((y) => lenAtY(T, y));
    T.yearLen = (geo.yearYs || []).map((y) => lenAtY(T, y - 26));
    table.current = T;
    heightRef.current = geo.h || 0;
    kickRef.current();
  }, [geo]);

  // Penjelajah mengikuti scroll (dihaluskan), menggambar jalur, dan membuka kartu
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const S = anim.current;
    let raf = 0;
    let last = 0;

    let lastH = '';
    let reachedN = 0;
    let yearsN = 0;
    const paint = () => {
      const T = table.current;
      if (!T) return;
      const l = S.cur;
      const [x, y] = pointAtLen(T, l);
      // Garis merah sudah tergambar utuh (sekali), lalu "dibuka" sampai posisi penjelajah.
      // Jalur selalu menurun, jadi membuka sampai y sama persis dengan menggambar sampai panjang l.
      // Pembukaan memakai transform (jendela naik, isi turun dengan jarak sama): hanya komposit GPU,
      // tanpa layout / repaint per frame, sehingga tetap mulus saat scroll ditarik (sentuh / drag scrollbar).
      const H = heightRef.current;
      const h = clamp(Math.round(y * 2) / 2, 0, H);
      const key = h + '|' + H;
      if (key !== lastH && drawnRef.current && drawnInRef.current) {
        lastH = key;
        const off = H - h;
        drawnRef.current.style.transform = `translate3d(0, ${-off}px, 0)`;
        drawnInRef.current.style.transform = `translate3d(0, ${off}px, 0)`;
      }
      if (travRef.current) travRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      let u = 0;
      while (u < T.dotLen.length && T.dotLen[u] <= l + 1) u++;
      if (u > reachedN) { reachedN = u; setReached(u); } // sekali terbuka, tetap terbuka
      let yo = 0;
      while (yo < T.yearLen.length && T.yearLen[yo] <= l + 1) yo++;
      if (yo > yearsN) { yearsN = yo; setYearsOn(yo); }
    };

    const frame = (t) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const diff = S.target - S.cur;
      if (reduce) S.cur = S.target;
      else {
        const maxStep = 40000 * dt; // fling cepat (sentuh / drag scrollbar) tidak lagi tertahan batas kecepatan
        S.cur += clamp(diff * (1 - Math.exp(-dt * 16)), -maxStep, maxStep);
        if (Math.abs(S.target - S.cur) < 0.3) S.cur = S.target;
      }
      paint();
      if (S.cur !== S.target) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const kick = () => {
      const el = wrapRef.current;
      const T = table.current;
      if (!el || !T) return;
      const r = el.getBoundingClientRect();
      S.target = lenAtY(T, innerHeight * 0.55 - r.top);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    kick();
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    return () => { removeEventListener('scroll', kick); removeEventListener('resize', kick); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    if (!box) return;
    const esc = (e) => e.key === 'Escape' && setBox(null);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [box]);

  // Daftar kartu hanya dirender ulang saat titik/tahun baru terbuka. Membuka/menutup modal tidak menyentuhnya lagi.
  const rows = useMemo(() => {
    let di = 0;
    return years.map((y, yi) => (
      <div key={y.year} className="ms-year">
        <div className={`ms-yh ${yearsOn > yi ? 'on' : ''}`} ref={(el) => (yearEls.current[yi] = el)}>
          <small>Tahun</small><b>{y.year}</b><i />
        </div>
        {y.items.map((m) => {
          const side = m.n % 2 ? 'l' : 'r';
          const myDot = di++;
          const open = reached > myDot;
          const last = m.n === total;
          return (
            <div key={m.n} className={`ms-row ${side} ${open ? 'on' : ''}`}>
              <span className={`ms-dot ${open ? 'lit' : ''}`} ref={(el) => (dots.current[myDot] = el)} aria-hidden="true" />
              <article className={`ms-card ${m.highlight ? 'hl' : ''}`}>
                <div className="ms-tx">
                  <p className="ms-meta"><b>{String(m.n).padStart(2, '0')}.</b><time>{m.date}</time>{m.tag && <span className="ms-tag">{m.tag}</span>}</p>
                  <h4>{m.title}</h4>
                  {m.desc && <p className="ms-desc">{m.desc}</p>}
                  <button className="ms-link" onClick={() => setBox(m)} onPointerEnter={() => warmPhoto(m.photo)} onFocus={() => warmPhoto(m.photo)}><Icon name="image" size={12} />Lihat foto polaroid</button>
                  {last && <span className="ms-cont"><VMark mono />To be continued</span>}
                </div>
                <Polaroid m={m} i={m.n} onOpen={setBox} />
              </article>
            </div>
          );
        })}
      </div>
    ));
  }, [years, reached, yearsOn, total]);

  return (
    <section className="ab-sec" id="milestone">
      <div className="ab-wrap">
        <SectionHead eyebrow="Milestone · Knight's path" title="Milestone" accent="Perjalanan Kimmy" ghost="MILESTONE" row
          desc="Menyusuri setiap jejak langkah, panggung, dan momen berharga Kimmy bersama VYRÉZTA." />

        <div className="ms" ref={wrapRef}>
          <svg className="ms-path" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
            <path ref={ghostRef} d={geo.d} className="route" />
          </svg>
          <div className="ms-drawn" ref={drawnRef} style={{ height: geo.h }} aria-hidden="true">
            <div className="ms-drawn-in" ref={drawnInRef}>
              <svg className="ms-path" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`}>
                <path d={geo.d} className="glow" />
                <path d={geo.d} className="line" />
              </svg>
            </div>
          </div>
          <span ref={travRef} className={`ms-trav ${geo.d ? 'ready' : ''}`} aria-hidden="true"><i /></span>

          {rows}

          <div className="ms-end">
            <span className={`ms-dot end ${reached > total ? 'lit' : ''}`} ref={(el) => (dots.current[total] = el)}><VMark mono /></span>
          </div>
        </div>
      </div>

      {boxShown && bx && (
        <div className={`lb ${boxClosing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={bx.title} onClick={() => setBox(null)}>
          <div className="lb-in" onClick={(e) => e.stopPropagation()}>
            <button className="lb-x" onClick={() => setBox(null)} aria-label="Tutup"><Icon name="close" size={18} /></button>
            <div className="lb-pol">
              <LightboxPhoto key={bx.n || bx.title} src={bx.photo} alt={bx.title} tone={bx.n || 0} />
              <span>{bx.polaroid}</span>
            </div>
            <h4>{bx.title}</h4>
            <small>{bx.date}</small>
          </div>
        </div>
      )}
    </section>
  );
}

/* ================= HALAMAN ================= */
export default function AboutKimmy() {
  // Footer sudah dirender di App.jsx untuk semua halaman, jadi tidak ditambahkan lagi di sini.
  return (
    <main className="ab">
      <ProfileHero />
      <DebutVideo />
      <Journey />
      <Stage />
      <Social />
      <CrossMarquee {...K.marquees.first} />
      <Featured />
      <CrossMarquee {...K.marquees.second} />
      <Milestone />
    </main>
  );
}
