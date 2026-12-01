import { useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import { VMark } from './Logo';
import { disclaimer as D } from '../data/disclaimer';
import '../styles/disclaimer.css';

const KEY = 'vyrezta-disclaimer-ok';
const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
const remember = () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* abaikan */ } };

/* Bagian disclaimer penuh di halaman utama (selalu tampil, tidak bisa ditutup). */
export function DisclaimerSection() {
  return (
    <section id="disclaimer" className="sec dsc-sec" aria-labelledby="dsc-title">
      <div className="dsc-card">
        <p className="dsc-eyebrow">{D.title}</p>
        <h2 id="dsc-title" className="dsc-head">{D.headline}</h2>
        <ul className="dsc-list">
          {D.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="dsc-credit">{D.credit}</p>
      </div>
    </section>
  );
}

/* Modal di tengah layar saat website pertama dibuka (sekali per sesi).
   Hanya bisa ditutup lewat tombol "Saya mengerti": klik di luar kartu dan tombol Esc sengaja tidak menutup. */
export function DisclaimerNotice({ active = true }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const btn = useRef(null);
  const timer = useRef(0);

  useEffect(() => {
    if (active && !seen()) setOpen(true);
  }, [active]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // kunci scroll halaman selama modal terbuka
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = prev; };
  }, [open]);

  // fokus langsung ke tombol agar bisa ditekan dengan Enter
  useEffect(() => {
    if (open && btn.current) btn.current.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  const close = () => {
    if (closing) return;
    remember();
    setClosing(true);
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(() => setOpen(false), reduce ? 0 : 320);
  };

  // fokus tidak boleh keluar dari modal (hanya ada satu elemen yang bisa difokuskan)
  const onKeyDown = (e) => {
    if (e.key === 'Tab' || e.key === 'Escape') {
      e.preventDefault();
      if (btn.current) btn.current.focus({ preventScroll: true });
    }
  };

  return (
    <div className={`dsc-modal${closing ? ' is-closing' : ''}`} onKeyDown={onKeyDown}>
      <div
        className="dsc-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dsc-m-title"
        aria-describedby="dsc-m-lead"
      >
        <div className="dsc-m-top" aria-hidden="true">
          <span className="dsc-m-glow" />
          <div className="dsc-m-brand">
            <VMark className="dsc-m-mark" />
            <b>VYRÉZTA</b>
          </div>
        </div>

        <span className="dsc-m-badge" aria-hidden="true">
          <i className="dsc-m-ring" />
          <Icon name="alert" size={30} stroke={2.2} />
        </span>

        <div className="dsc-m-body">
          <p className="dsc-m-eyebrow">{D.title}</p>
          <h2 id="dsc-m-title" className="dsc-m-head">{D.headline}</h2>
          <p id="dsc-m-lead" className="dsc-m-lead">{D.lead}</p>

          <ul className="dsc-m-list">
            {D.items.map((it, i) => (
              <li key={it.title} className="dsc-m-item" style={{ '--i': i }}>
                <span className="dsc-m-ico" aria-hidden="true"><Icon name={it.icon} size={19} /></span>
                <span className="dsc-m-txt">
                  <b>{it.title}</b>
                  <span>{it.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <button type="button" ref={btn} className="dsc-m-btn" onClick={close}>
            <Icon name="check" size={18} stroke={2.6} />
            <span>{D.noticeButton}</span>
          </button>
          <p className="dsc-m-hint">{D.noticeHint}</p>
        </div>
      </div>
    </div>
  );
}


/* Teks disclaimer di footer (tampil di semua halaman). Teks saja, tanpa kotak. */
export function DisclaimerFooter() {
  return (
    <div className="dsc-ft" role="note" aria-label={D.footerLabel}>
      <p className="dsc-ft-label"><span>{D.footerLabel}</span></p>
      <p className="dsc-ft-head">{D.headline}</p>
      <p className="dsc-ft-text">{D.short}</p>
      <p className="dsc-ft-credit">{D.credit}</p>
    </div>
  );
}