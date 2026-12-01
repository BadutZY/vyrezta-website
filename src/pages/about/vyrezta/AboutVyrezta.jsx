import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icon, { socialIcon } from '../../../common/components/Icons';
import { VMark } from '../../../common/components/Logo';
import { Button, CrossMarquee, Reveal, SectionHead } from '../../../common/components/Common';
import { Photo, Topo } from '../kimmy/AboutKimmy';
import { usePhotoModal, ZoomTrigger } from '../../../common/components/PhotoModal';
import { site } from '../../../common/data/content';
import * as D from './data/vyrezta';
import { goTo, navigate, prefersReducedMotion, useDragScroll, useInView, useScrollSpy } from '../../../common/hooks/hooks';

/** Menu sub-navigasi yang aktif (menu 'Nama & Logo' hilang otomatis bila kedua bagiannya disembunyikan). */
const navItems = D.about.nav
  .filter(([, , visible]) => !visible || visible())
  .map(([id, label, , maint]) => ({ id, label, maintenance: !!maint && maint() }));

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Progres 0..1 sebuah elemen saat melewati layar (ditulis ke CSS var --p, tanpa render ulang). */
function useFlow(ref, steps = 0) {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = reduce ? 1 : clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1);
        el.style.setProperty('--p', p.toFixed(4));
        if (steps) setLit((o) => { const n = Math.ceil(p * steps - 0.02); return n > o ? n : o; });
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
    // eslint-disable-next-line
  }, [steps]);
  return lit;
}

/* ================= HERO ================= */
function Hero() {
  const A = D.about;
  const ref = useRef(null);

  // parallax halus emblem mengikuti pointer
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const on = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    el.addEventListener('pointermove', on);
    return () => el.removeEventListener('pointermove', on);
  }, []);

  return (
    <section className="ab-hero vy-hero" id="tentang" ref={ref}>
      <Topo />
      <div className="ab-wrap vy-hero-grid">
        <div className="vy-hero-l">
          <p className="ab-eyebrow ab-in" style={{ '--d': '0ms' }}><VMark className="eyebrow-mark" /><i />{A.eyebrow}</p>
          <h1 className="vy-title ab-in" style={{ '--d': '80ms' }}>
            <span>About</span>
            <b>{A.title}</b>
          </h1>
          <p className="ab-sub ab-in" style={{ '--d': '160ms' }}>{A.sub}</p>
          <p className="vy-intro ab-in" style={{ '--d': '240ms' }}>{A.intro}</p>
          <blockquote className="vy-quote ab-in" style={{ '--d': '320ms' }}>
            <Icon name="star" size={16} />
            <p>{A.quote}</p>
          </blockquote>
          <div className="vy-chips ab-in" style={{ '--d': '420ms' }}>
            {A.chips.map((c, i) => <span key={c} style={{ '--i': i }}><i />{c}</span>)}
          </div>
        </div>

        <div className="vy-hero-r ab-in" style={{ '--d': '200ms' }}>
          <div className="vy-emblem" aria-hidden="true">
            <span className="vy-ring r1" />
            <span className="vy-ring r2" />
            <span className="vy-ring r3" />
            <span className="vy-glow" />
            <div className="vy-emblem-core">
              <VMark className="vy-emblem-mark" />
            </div>
            <span className="vy-orb o1"><Icon name="star" size={16} /></span>
            <span className="vy-orb o2"><Icon name="heart" size={16} /></span>
            <span className="vy-orb o3"><Icon name="users" size={16} /></span>
            <span className="vy-orb o4"><Icon name="smile" size={16} /></span>
          </div>
          <p className="vy-est"><i />Fanbase · {site.established}</p>
        </div>
      </div>
      <a className="vy-scroll" href="/about/vyrezta" onClick={(e) => { e.preventDefault(); goTo(navItems[1]?.id); }} aria-label="Gulir ke bawah">
        <span /><small>Gulir</small>
      </a>
    </section>
  );
}

/* ================= SUB NAV (scrollspy) ================= */
function SubNav() {
  const ids = navItems.map((n) => n.id);
  const active = useScrollSpy(ids);
  const barRef = useRef(null);

  // chip aktif selalu terlihat di bar yang bisa digeser (mobile)
  useEffect(() => {
    const bar = barRef.current;
    const el = bar?.querySelector('.on');
    if (bar && el) bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <div className="vy-sub">
      <div className="ab-wrap">
        <nav className="vy-sub-bar" ref={barRef} aria-label="Navigasi halaman">
          {navItems.map(({ id, label, maintenance }) => (
            <button key={id} className={`${active === id ? 'on' : ''} ${maintenance ? 'maint' : ''}`} onClick={() => goTo(id)}>
              {label}
              {maintenance && <em className="vy-sub-maint">Maintenance</em>}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

/* ================= CERITA NAMA ================= */
function NameStory() {
  const N = D.nameStory;
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className="ab-sec vy-name" id="nama">
      <div className="ab-wrap">
        <SectionHead eyebrow={N.eyebrow} title={N.title} accent={N.accent} ghost="NAMA" />
        <div ref={ref} className={`vy-name-card ${inView ? 'in' : ''}`}>
          <div className="vy-name-spark" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
          </div>
          <p className="vy-name-kicker">VYRÉZTA <Icon name="arrow" size={14} /> filosofi</p>
          <h3 className="vy-name-phrase">
            {N.phrase.split(' ').map((w, i) => (
              <span key={i} style={{ '--i': i }}><em>{w}</em></span>
            ))}
          </h3>
          <div className="vy-name-body">
            {N.body.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="vy-name-bar" aria-hidden="true"><i /><span /></div>
        </div>
      </div>
    </section>
  );
}

/* ================= ARTI LOGO ================= */
function Glyph({ id }) {
  switch (id) {
    case 'star':
      return (
        <svg viewBox="0 0 100 100" className="gl gl-star" aria-hidden="true">
          <circle cx="50" cy="50" r="38" className="gl-halo" />
          <polygon points="50 10 61.8 36.4 90.5 39.4 69 58.8 75.2 87 50 72.5 24.8 87 31 58.8 9.5 39.4 38.2 36.4" className="gl-fill" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 100 100" className="gl gl-sun" aria-hidden="true">
          <g className="gl-rays">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="50" y1="9" x2="50" y2="20" transform={`rotate(${i * 30} 50 50)`} />
            ))}
          </g>
          <circle cx="50" cy="50" r="19" className="gl-fill" />
          <circle cx="50" cy="50" r="27" className="gl-halo" />
        </svg>
      );
    case 'petal':
      return (
        <svg viewBox="0 0 100 100" className="gl gl-petal" aria-hidden="true">
          <path className="gl-p l" d="M50 88C34 70 14 46 14 20c14 2 28 14 36 34Z" />
          <path className="gl-p r" d="M50 88C66 70 86 46 86 20c-14 2-28 14-36 34Z" />
          <circle cx="50" cy="90" r="3.5" className="gl-fill" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 100 100" className="gl gl-unite" aria-hidden="true">
          <circle cx="50" cy="50" r="42" className="gl-halo" />
          <g className="gl-rays">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="50" y1="8" x2="50" y2="16" transform={`rotate(${i * 30} 50 50)`} />
            ))}
          </g>
          <path className="gl-p l" d="M50 82C38 68 24 52 24 34c10 2 20 10 26 24Z" />
          <path className="gl-p r" d="M50 82C62 68 76 52 76 34c-10 2-20 10-26 24Z" />
          <polygon points="50 28 54.6 38.2 65.7 39.4 57.4 46.9 59.8 57.8 50 52.2 40.2 57.8 42.6 46.9 34.3 39.4 45.4 38.2" className="gl-fill" />
        </svg>
      );
  }
}

function LogoMeaning() {
  const L = D.logoMeaning;
  return (
    <section className="ab-sec" id="logo">
      <div className="ab-wrap">
        <SectionHead eyebrow={L.eyebrow} title={L.title} accent={L.accent} ghost="LOGO" />
        <div className="vy-logo-grid">
          {L.items.map((it, i) => (
            <Reveal key={it.id} as="article" delay={i * 110} className={`vy-logo-card ${i === 3 ? 'wide' : ''}`}>
              <span className="vy-logo-no">{String(i + 1).padStart(2, '0')}</span>
              <div className="vy-logo-gl"><Glyph id={it.id} /></div>
              <div className="vy-logo-tx">
                <h4>{it.title}</h4>
                <p>{it.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= APA ITU + NILAI ================= */
function WhatIs() {
  const W = D.whatIs;
  return (
    <section className="ab-sec vy-what" id="nilai">
      <div className="ab-wrap">
        <SectionHead eyebrow={W.eyebrow} title={W.title} accent={W.accent} ghost="NILAI" desc={W.desc} />
        <div className="vy-values">
          {W.values.map((v, i) => (
            <Reveal key={v.title} delay={i * 100} className="vy-value">
              <span className="vy-value-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="vy-value-ic"><Icon name={v.icon} size={22} /></span>
              <h4>{v.title}</h4>
              <p>{v.text}</p>
              <i className="vy-value-line" aria-hidden="true" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhoCan() {
  const W = D.whoCan;
  return (
    <section className="ab-sec vy-who">
      <div className="ab-wrap vy-who-grid">
        <div>
          <SectionHead eyebrow={W.eyebrow} title={W.title} accent={W.accent} ghost="SIAPA" />
          <Reveal><p className="vy-lead">{W.lead}</p></Reveal>
          <Reveal delay={120}>
            <p className="vy-welcome"><VMark mono />{W.closing}</p>
          </Reveal>
        </div>
        <div className="vy-who-list">
          {W.points.map((p, i) => (
            <Reveal key={p.title} delay={i * 120} className="vy-who-item">
              <span className="vy-who-ic"><Icon name={p.icon} size={20} /></span>
              <span><b>{p.title}</b><small>{p.text}</small></span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= KEANGGOTAAN ================= */
function Membership() {
  const M = D.membership;
  return (
    <section className="ab-sec" id="gabung">
      <div className="ab-wrap">
        <SectionHead eyebrow={M.eyebrow} title={M.title} accent={M.accent} ghost="MEMBER" desc={M.desc} />
        <div className="vy-tiers">
          {M.tiers.map((t, i) => (
            <Reveal key={t.id} as="article" delay={i * 140} className={`vy-tier ${t.featured ? 'feat' : ''}`}>
              <div className="vy-tier-h">
                <span className="vy-tier-ic"><Icon name={t.icon} size={20} /></span>
                <span className="vy-tier-tag">{t.tag}</span>
              </div>
              <h3>{t.title}</h3>
              <ul>
                {t.items.map((it, k) => (
                  <li key={it} style={{ '--k': k }}><Icon name="check" size={14} stroke={3} />{it}</li>
                ))}
              </ul>
              {t.featured && <span className="vy-tier-shine" aria-hidden="true" />}
            </Reveal>
          ))}
        </div>
        <Reveal><p className="vy-tier-note"><Icon name="flag" size={14} />{M.note}</p></Reveal>
      </div>
    </section>
  );
}

/* ================= CARA MENJADI ANGGOTA ================= */
function Steps() {
  const S = D.steps;
  const ref = useRef(null);
  const lit = useFlow(ref, S.list.length);
  return (
    <section className="ab-sec vy-steps">
      <div className="ab-wrap">
        <SectionHead eyebrow={S.eyebrow} title={S.title} accent={S.accent} ghost="LANGKAH" desc={S.desc} />
        <div className="vy-flow" ref={ref}>
          <span className="vy-flow-line" aria-hidden="true"><i /></span>
          {S.list.map((s, i) => (
            <Reveal key={s.title} as="article" delay={60} className={`vy-step ${lit > i ? 'lit' : ''} ${i % 2 ? 'r' : 'l'}`}>
              <span className="vy-step-dot" aria-hidden="true"><Icon name={s.icon} size={16} /></span>
              <div className="vy-step-card">
                <small>{String(i + 1).padStart(2, '0')}</small>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="vy-warn" role="note">
          <span className="vy-warn-ic"><Icon name="flag" size={18} /></span>
          <span><b>{S.noteTitle}</b><p>{S.note}</p></span>
        </Reveal>
      </div>
    </section>
  );
}

function AfterJoin() {
  const A = D.afterJoin;
  return (
    <section className="ab-sec vy-after">
      <div className="ab-wrap">
        <SectionHead eyebrow={A.eyebrow} title={A.title} accent={A.accent} ghost="MANFAAT" desc={A.desc} />
        <div className="vy-after-grid">
          {A.items.map((it, i) => (
            <Reveal key={it.title} as="article" delay={i * 100} className="vy-after-card">
              <span className="vy-after-ic"><Icon name={it.icon} size={22} /></span>
              <h4>{it.title}</h4>
              <p>{it.text}</p>
              <span className="vy-after-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= STRUKTUR ORGANISASI ================= */
function OrgCard({ node, depth, idx, id, color }) {
  return (
    <div className={`vy-org-node d${depth}`} data-n={id} style={{ '--i': idx, ...(color ? { '--c': color } : {}) }}>
      <span className="vy-org-av"><VMark mono /></span>
      <span className="vy-org-tx">
        <small>{node.role}</small>
        <b>{node.name}</b>
      </span>
    </div>
  );
}

/** Jalur siku (turun → belok → turun) dengan sudut membulat. */
function elbow(x1, y1, x2, y2) {
  const my = y1 + (y2 - y1) / 2;
  const dx = x2 - x1;
  if (Math.abs(dx) < 1) return `M${x1} ${y1}V${y2}`;
  const r = Math.min(14, Math.abs(dx) / 2, (y2 - y1) / 2);
  const s = Math.sign(dx);
  return `M${x1} ${y1}V${my - r}Q${x1} ${my} ${x1 + s * r} ${my}H${x2 - s * r}Q${x2} ${my} ${x2} ${my + r}V${y2}`;
}

/** Lengkung halus dari satu titik ke bawah (menyebar seperti kipas). */
function fan(x1, y1, x2, y2) {
  const d = (y2 - y1) * 0.55;
  return `M${x1} ${y1}C${x1} ${y1 + d} ${x2} ${y2 - d} ${x2} ${y2}`;
}

function Org() {
  const O = D.org;
  const maint = D.features.orgMaintenance;
  const [ref, inView] = useInView({ threshold: 0.2 });
  const { ref: dragRef, bind } = useDragScroll();
  const innerRef = useRef(null);
  const [wires, setWires] = useState({ w: 0, h: 0, paths: [] });
  let n = 0;

  // ukur posisi kartu → gambar garis penghubung (otomatis ikut saat ukuran berubah)
  useLayoutEffect(() => {
    const root = innerRef.current;
    if (!root) return;
    const measure = () => {
      // offset* tidak terpengaruh transform animasi masuk, jadi posisi garis selalu akurat
      const at = (id, edge) => {
        const el = root.querySelector(`[data-n="${id}"]`);
        if (!el) return null;
        return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + (edge === 'top' ? 0 : el.offsetHeight) };
      };
      const base = { width: root.offsetWidth, height: root.offsetHeight };
      const paths = [];
      const own = at('owner', 'bottom');
      O.leaders.forEach((_, i) => {
        const t = at(`lead${i}`, 'top');
        if (own && t) paths.push({ d: elbow(own.x, own.y, t.x, t.y), c: 'var(--org-line)', k: `o${i}` });
      });
      const jn = at('junction', 'top');
      O.divisions.forEach((dv, i) => {
        const t = at(`div${i}`, 'top');
        if (jn && t) paths.push({ d: fan(jn.x, jn.y, t.x, t.y), c: dv.color, k: `f${i}`, fan: true });
        const from = at(`div${i}`, 'bottom');
        dv.members.forEach((_, m) => {
          const mt = at(`div${i}m${m}`, 'top');
          if (from && mt) paths.push({ d: elbow(from.x, from.y, mt.x, mt.y), c: dv.color, k: `m${i}-${m}` });
        });
      });
      setWires({ w: base.width, h: base.height, paths });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [O]);

  // posisikan bagan di tengah area geser saat pertama tampil
  useEffect(() => {
    const el = dragRef.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [dragRef, wires.w]);

  return (
    <section className="ab-sec vy-orgsec" id="struktur">
      <div className="ab-wrap">
        <SectionHead eyebrow={O.eyebrow} title={O.title} accent={O.accent} ghost="TIM" desc={O.desc} row>
          <span className="vy-org-badge"><i />{maint ? 'Maintenance · dalam perbaikan' : O.badge}</span>
        </SectionHead>
        <div ref={ref} className={`vy-org ${inView ? 'in' : ''} ${maint ? 'is-maint' : ''}`}>
          {maint && (
            <div className="vy-org-maint" role="status">
              <span className="vy-org-maint-ic"><Icon name="flag" size={22} /></span>
              <b>Sedang Maintenance</b>
              <p>Struktur organisasi sedang dalam perbaikan dan akan segera diperbarui. Terima kasih sudah menunggu!</p>
            </div>
          )}
          <div className="vy-org-scroll rail-drag" ref={dragRef} {...(maint ? {} : bind)} aria-hidden={maint || undefined}>
            <div className="vy-org-inner vy-chart" ref={innerRef}>
              <svg className="vy-wires" width={wires.w} height={wires.h} aria-hidden="true">
                {wires.paths.map((p) => (
                  <path key={p.k} d={p.d} stroke={p.c} className={p.fan ? 'fan' : ''} />
                ))}
              </svg>

              <OrgCard node={O.owner} depth={0} idx={n++} id="owner" />
              <div className="vy-chart-lead">
                {O.leaders.map((l, i) => <OrgCard key={l.role} node={l} depth={1} idx={n++} id={`lead${i}`} />)}
              </div>
              <span className="vy-chart-jn" data-n="junction" aria-hidden="true" />

              <div className="vy-chart-divs">
                {O.divisions.map((dv, i) => (
                  <div className="vy-chart-div" key={dv.name}>
                    <div className="vy-org-div" data-n={`div${i}`} style={{ '--c': dv.color, '--i': n++ }}>{dv.name}</div>
                    <div className="vy-chart-mem">
                      {dv.members.map((m, k) => (
                        <OrgCard key={m.role} node={m} depth={2} idx={n++} id={`div${i}m${k}`} color={dv.color} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {!maint && <p className="vy-org-hint"><Icon name="left" size={12} />Geser untuk melihat seluruh bagan<Icon name="right" size={12} /></p>}
        </div>
      </div>
    </section>
  );
}

/* ================= PROJECT ================= */
function Projects() {
  const P = D.projects;
  const { ref, scrollBy, bind } = useDragScroll();
  return (
    <section className="ab-sec ab-wide vy-proj" id="project">
      <div className="ab-wrap">
        <SectionHead eyebrow={P.eyebrow} title={P.title} accent={P.accent} ghost="PROJECT" row desc={P.desc}>
          <div className="arrows">
            <button className="round" onClick={() => scrollBy(-1)} aria-label="Sebelumnya"><Icon name="left" size={18} /></button>
            <button className="round fill" onClick={() => scrollBy(1)} aria-label="Berikutnya"><Icon name="right" size={18} /></button>
          </div>
        </SectionHead>
      </div>
      <div className="rail vy-rail" ref={ref} {...bind}>
        {P.list.map((p, i) => (
          <a key={p.tag} className="vy-pj" href="/about/vyrezta" onClick={(e) => e.preventDefault()} style={{ '--i': i }}>
            <span className="vy-pj-no">{String(i + 1).padStart(2, '0')}</span>
            <span className="vy-pj-ic"><Icon name={p.icon} size={22} /></span>
            <h4>{p.tag}</h4>
            <p>{p.text}</p>
            <span className="vy-pj-more">Lihat Detail<Icon name="arrowUpRight" size={15} /></span>
            <span className="vy-pj-notch a" aria-hidden="true" /><span className="vy-pj-notch b" aria-hidden="true" />
          </a>
        ))}
        <span className="rail-end" aria-hidden="true" />
      </div>
    </section>
  );
}

/* ================= GALERI ================= */
function Gallery() {
  const G = D.gallery;
  const [open, modal] = usePhotoModal(G.photos.map((p) => ({ src: p.src, alt: p.caption, label: p.caption })));
  return (
    <section className="ab-sec" id="galeri">
      <div className="ab-wrap">
        <SectionHead eyebrow={G.eyebrow} title={G.title} accent={G.accent} ghost="GALERI" desc={G.desc} />
        <div className="vy-gal">
          {G.photos.map((p, i) => (
            <Reveal key={i} as="figure" delay={(i % 3) * 90} className="vy-gal-i">
              <Photo src={p.src} alt={p.caption} tone={i} />
              {p.src && <ZoomTrigger onOpen={(e) => open(i, e)} label={`Perbesar ${p.caption}`} />}
              <figcaption><Icon name="camera" size={13} />{p.caption}</figcaption>
            </Reveal>
          ))}
        </div>
        {site.socials.length > 0 && (
          <Reveal className="vy-follow">
            <span>{G.followLabel}</span>
            <div>
              {site.socials.filter((s) => s.id !== 'youtube').map((s) => (
                <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                  <Icon name={socialIcon[s.id]} size={17} /><b>{s.label}</b>
                </a>
              ))}
            </div>
          </Reveal>
        )}
      </div>
      {modal}
    </section>
  );
}

/* ================= GUIDELINES ================= */
function Rules() {
  const R = D.rules;
  const [open, setOpen] = useState(0);
  return (
    <section className="ab-sec vy-rules" id="aturan">
      <div className="ab-wrap">
        <SectionHead eyebrow={R.eyebrow} title={R.title} accent={R.accent} ghost="RULES" />
        <div className="vy-rules-grid">
          <Reveal className="vy-rules-intro">
            <p className="vy-rules-hello"><VMark mono />{R.hello}</p>
            {R.intro.map((t) => <p key={t}>{t}</p>)}
          </Reveal>
          <div className="vy-acc">
            {R.list.map((r, i) => (
              <Reveal key={r.title} delay={i * 70} className={`vy-acc-i ${open === i ? 'open' : ''}`}>
                <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                  <span className="vy-acc-no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="vy-acc-ic"><Icon name={r.icon} size={16} /></span>
                  <b>{r.title}</b>
                  <Icon name="plus" size={20} stroke={2.5} className="vy-acc-plus" />
                </button>
                <div className="vy-acc-body"><div><p>{r.text}</p></div></div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="vy-bersama">
          <span className="vy-bersama-mark" aria-hidden="true"><VMark mono /></span>
          <h3>{R.closingTitle}</h3>
          {R.closing.map((t) => <p key={t}>{t}</p>)}
        </Reveal>
      </div>
    </section>
  );
}

/* ================= PENUTUP ================= */
function Outro() {
  const O = D.outro;
  return (
    <section className="ab-sec vy-outro">
      <div className="ab-wrap">
        <Reveal className="vy-outro-card">
          <div className="vy-outro-glow" aria-hidden="true" />
          <p className="ab-eyebrow"><VMark className="eyebrow-mark" /><i />{O.eyebrow}</p>
          <h2><span>{O.title}</span> <em>{O.accent}</em></h2>
          {O.text.map((t) => <p key={t} className="vy-outro-p">{t}</p>)}
          <p className="vy-outro-w">{O.welcome}</p>
          <div className="vy-outro-cta">
            <Button variant="red" onClick={() => navigate('gabung')}>Gabung sekarang</Button>
            <Button variant="cream" icon="arrowUpRight" onClick={() => navigate('about-kimmy')}>Kenali Kimmy</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= HALAMAN ================= */
export default function AboutVyrezta() {
  return (
    <main className="ab vy">
      <Hero />
      <SubNav />
      {D.features.nameStory && <NameStory />}
      {D.features.logoMeaning && <LogoMeaning />}
      <CrossMarquee {...D.marquees.first} />
      <WhatIs />
      <WhoCan />
      <Membership />
      <Steps />
      <AfterJoin />
      <CrossMarquee {...D.marquees.second} />
      <Org />
      <Projects />
      <Gallery />
      <Rules />
      <Outro />
    </main>
  );
}