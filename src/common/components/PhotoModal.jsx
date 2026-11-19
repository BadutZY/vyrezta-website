import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icons';
import { usePresence, useScrollLock } from '../hooks/hooks';

/**
 * Modal foto untuk halaman Project.
 * - Foto tampil 100% (object-fit: contain), tidak pernah terpotong di layar apa pun.
 * - Tombol kiri/kanan, keyboard (Esc, panah), swipe di layar sentuh, klik latar untuk menutup.
 * - Foto sebelum/sesudahnya dimuat lebih dulu agar perpindahan terasa cepat.
 *
 * Pemakaian:
 *   const [open, modal] = usePhotoModal(items);   // items: [{ src, alt, label }]
 *   <button onClick={(e) => open(i, e)} />  ...  {modal}
 */
export function usePhotoModal(items) {
  const [index, setIndex] = useState(null);
  const origin = useRef(null);
  const open = useCallback((i, e) => {
    origin.current = e?.currentTarget || null;
    setIndex(i);
  }, []);
  const close = useCallback(() => {
    setIndex(null);
    const el = origin.current;
    if (el && el.focus) setTimeout(() => el.focus({ preventScroll: true }), 0);
  }, []);
  const modal = <PhotoModal items={items} index={index} onClose={close} onIndex={setIndex} />;
  return [open, modal];
}

/** Tombol transparan yang menutupi seluruh foto; dipasang di dalam elemen berposisi relatif. */
export function ZoomTrigger({ onOpen, label = 'Perbesar foto' }) {
  return (
    <button type="button" className="pm-trigger" onClick={onOpen} aria-label={label}>
      <span className="pm-hint" aria-hidden="true"><Icon name="expand" size={15} /></span>
    </button>
  );
}

export function PhotoModal({ items, index, onClose, onIndex }) {
  const open = index !== null;
  const lastIndex = useRef(index);
  if (open) lastIndex.current = index;
  const [shown, closing] = usePresence(open, 320);
  useScrollLock(shown);
  const idx = open ? index : lastIndex.current;
  const count = items.length;
  const closeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const go = useCallback((d) => onIndex((index + d + count) % count), [index, count, onIndex]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && count > 1) go(1);
      else if (e.key === 'ArrowLeft' && count > 1) go(-1);
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
    };
  }, [open, go, onClose, count]);

  // reset status muat tiap pindah foto + muat tetangganya
  useEffect(() => {
    if (!open) return;
    setLoaded(false);
    setFailed(false);
    [1, -1].forEach((d) => {
      const n = items[(index + d + count) % count];
      if (n?.src) { const im = new Image(); im.src = n.src; }
    });
    // eslint-disable-next-line
  }, [open, index]);

  if (!shown || typeof document === 'undefined') return null;
  const it = items[idx];
  if (!it) return null;
  let sx = 0;

  return createPortal(
    <div
      className={`pm ${closing ? 'closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={it.label || it.alt || 'Foto'}
      onClick={onClose}
      onTouchStart={(e) => { sx = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - sx;
        if (count > 1 && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <button ref={closeRef} type="button" className="pm-x" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Tutup"><Icon name="close" size={20} /></button>
      {count > 1 && <button type="button" className="pm-n prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Foto sebelumnya"><Icon name="left" size={22} /></button>}

      <figure key={idx} className={`pm-fig ${loaded ? 'ready' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="pm-stage">
          {!loaded && !failed && <span className="pm-spin" aria-hidden="true" />}
          {failed ? (
            <p className="pm-fail">Foto tidak dapat dimuat.</p>
          ) : (
            <img className="pm-img" src={it.src} alt={it.alt || it.label || ''} draggable="false" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
          )}
        </div>
        <figcaption>
          <b>{it.label || it.alt}</b>
          {count > 1 && <span>{String(idx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>}
        </figcaption>
      </figure>

      {count > 1 && <button type="button" className="pm-n next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Foto berikutnya"><Icon name="right" size={22} /></button>}
    </div>,
    document.body
  );
}
