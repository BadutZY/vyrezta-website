import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { VMark } from '../components/Logo';
import { ROUTE_PATH, prefersReducedMotion } from '../hooks/hooks';
import { stripEmoji } from '../../../shared/emoji.js';

/* ============================================================
   Chatbot VYRÉZTA (pojok kanan bawah)
   - Memanggil POST /api/chat (server/chat.js). API key TIDAK ada di sini.
   - Jawaban ditulis sebagai teks biasa + markdown sangat sederhana (**tebal**, - daftar, [tautan](/halaman)).
     Dirender tanpa dangerouslySetInnerHTML, dan tautan divalidasi (hanya halaman situs ini + media sosial resmi).
   - TANPA EMOJI sama sekali: dibuang dari ketikan pengguna, riwayat tersimpan, dan jawaban bot (shared/emoji.js).
   - Notifikasi (balon chat yang menunjuk ke logo) muncul di SETIAP kali halaman dibuka/di-refresh,
     tepat setelah layar loading selesai.
   ============================================================ */

const MAX_CHARS = 500;
const STORE_KEY = 'vyrezta-chat-v1';

const SUGGESTIONS = [
  'Siapa itu Kimmy?',
  'Apa itu VYRÉZTA?',
  'Bagaimana cara bergabung?',
  'Project apa saja yang ada?',
  'Merchandise apa yang tersedia?',
  'Apa saja aturan komunitas?',
  'Milestone Kimmy',
  'Harga Birthday T-Shirt',
  'Media sosial resmi',
  'Apa isi halaman Jadwal?',
];
const FIRST_CHIPS = SUGGESTIONS.slice(0, 6);

/* ---------- Validasi tautan ---------- */
const ROUTE_SET = new Set(Object.values(ROUTE_PATH));
const EXTERNAL = {
  'x.com': 'X',
  'twitter.com': 'X',
  'instagram.com': 'Instagram',
  'tiktok.com': 'TikTok',
  'threads.com': 'Threads',
  'idn.app': 'IDN Live',
  'showroom-live.com': 'Showroom',
  'tokopedia.com': 'Tokopedia',
};

function resolveHref(raw) {
  const href = String(raw || '').trim();
  // tautan internal: "/about/kimmy" (format baru) atau "#/about/kimmy" (format lama, tetap diterima)
  if (href.startsWith('/') || href.startsWith('#/')) {
    const path = (href.startsWith('#') ? href.slice(1) : href).replace(/\/+$/, '') || '/';
    return ROUTE_SET.has(path) ? { href: path, internal: true } : null;
  }
  try {
    const u = new URL(href);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^www\./, '');
    const hit = Object.keys(EXTERNAL).find((h) => host === h || host.endsWith(`.${h}`));
    return hit ? { href: u.href, internal: false, site: EXTERNAL[hit] } : null;
  } catch (e) {
    return null;
  }
}

/* ---------- Markdown mini ---------- */
const INLINE = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s)]+)/g;

function Inline({ text, onLink }) {
  const out = [];
  let last = 0;
  let m;
  let k = 0;
  INLINE.lastIndex = 0;
  while ((m = INLINE.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      out.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('[')) {
      const mm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const r = mm && resolveHref(mm[2]);
      out.push(r ? <Link key={k++} r={r} label={mm[1]} onLink={onLink} /> : (mm ? mm[1] : tok));
    } else {
      const r = resolveHref(tok.replace(/[.,;:!?]+$/, ''));
      out.push(r ? <Link key={k++} r={r} label={r.site || tok} onLink={onLink} /> : '');
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Link({ r, label, onLink }) {
  return r.internal ? (
    <a className="cw-link" href={r.href} onClick={onLink}>
      {label}
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" /></svg>
    </a>
  ) : (
    <a className="cw-link ext" href={r.href} target="_blank" rel="noopener noreferrer">
      {label}
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" /></svg>
    </a>
  );
}

function Markdown({ text, onLink }) {
  const blocks = useMemo(() => {
    const out = [];
    for (const chunk of stripEmoji(text, { emoticons: true }).split(/\n{2,}/)) {
      const lines = chunk.split('\n').filter((l) => l.trim());
      if (!lines.length) continue;
      let i = 0;
      while (i < lines.length) {
        const bullet = /^\s*(?:[-*•])\s+/;
        const numbered = /^\s*\d+[.)]\s+/;
        if (bullet.test(lines[i]) || numbered.test(lines[i])) {
          const ordered = numbered.test(lines[i]);
          const re = ordered ? numbered : bullet;
          const items = [];
          while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''));
          out.push({ t: ordered ? 'ol' : 'ul', items });
        } else {
          const para = [];
          while (i < lines.length && !bullet.test(lines[i]) && !numbered.test(lines[i])) para.push(lines[i++]);
          out.push({ t: 'p', lines: para });
        }
      }
    }
    return out;
  }, [text]);

  return blocks.map((b, i) => {
    if (b.t === 'p') {
      return (
        <p key={i}>
          {b.lines.map((l, j) => (
            <span key={j}>{j > 0 && <br />}<Inline text={l} onLink={onLink} /></span>
          ))}
        </p>
      );
    }
    const Tag = b.t;
    return <Tag key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} onLink={onLink} /></li>)}</Tag>;
  });
}

/** Potongan teks saat sedang "diketik": jangan tampilkan **, [ atau ( yang belum lengkap. */
function safePartial(s) {
  let t = s;
  const open = t.lastIndexOf('[');
  if (open > -1 && !/\]\([^)]*\)/.test(t.slice(open))) t = t.slice(0, open);
  if ((t.match(/\*\*/g) || []).length % 2 === 1) t = t.replace(/\*\*(?!.*\*\*)/s, '');
  return t.replace(/https?:\/\/\S*$/, '');
}

function Typed({ text, animate, onTick, onDone, onLink }) {
  const [n, setN] = useState(animate ? 0 : text.length);
  const done = useRef(!animate);
  useEffect(() => {
    if (!animate || prefersReducedMotion()) {
      setN(text.length);
      if (!done.current) { done.current = true; onDone?.(); }
      return undefined;
    }
    let raf = 0;
    let t0 = 0;
    const SPEED = 190; // karakter / detik
    const step = (t) => {
      if (!t0) t0 = t;
      const target = Math.min(text.length, Math.floor(((t - t0) / 1000) * SPEED) + 1);
      setN(target);
      onTick?.();
      if (target < text.length) raf = requestAnimationFrame(step);
      else if (!done.current) { done.current = true; onDone?.(); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animate]);
  return <Markdown text={n >= text.length ? text : safePartial(text.slice(0, n))} onLink={onLink} />;
}

/* ---------- Ikon kecil ---------- */
const Ico = {
  close: <path d="M6 6l12 12M18 6L6 18" />,
  reset: <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />,
  send: <path d="M5 12h13M12 5.5L18.5 12 12 18.5" />,
  retry: <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />,
};
const I = ({ n, size = 18, w = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{Ico[n]}</svg>
);

/* ---------- Launcher: lambang dua sayap + balon notifikasi yang menunjuk ke lambang ---------- */
function Launcher({ open, ready, badge, note, noteText, onClick, onNoteOpen, onNoteClose, controls }) {
  const id = useId().replace(/:/g, '');
  const A = 'M132 70H530L700 240H837L890 293L622 560Z';
  const B = 'M667 70H1468L978 560H768L963 366Z';
  return (
    <div className={`cw-dock ${open ? 'is-open' : ''} ${ready ? 'is-ready' : ''} ${badge && !open ? 'has-badge' : ''}`}>
      {note === 'typing' && (
        <div className="cw-bubble cw-typing" key="typing" aria-hidden="true"><i /><i /><i /></div>
      )}
      {(note === 'shown' || note === 'out') && (
        <div className={`cw-bubble cw-note ${note === 'out' ? 'out' : ''}`} key="note" role="status">
          <button type="button" className="cw-note-x" onClick={onNoteClose} aria-label="Tutup notifikasi"><I n="close" size={12} w={3} /></button>
          <button type="button" className="cw-note-body" onClick={onNoteOpen}>
            <span className="cw-note-av"><VMark mono className="cw-note-mark" /></span>
            <span className="cw-note-main">
              <span className="cw-note-name">Asisten VYRÉZTA</span>
              <span className="cw-note-text">{noteText}</span>
              <span className="cw-note-cta">Mulai bertanya<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" /></svg></span>
            </span>
          </button>
        </div>
      )}
      <button
        type="button"
        className="cw-fab"
        onClick={onClick}
        aria-label={open ? 'Tutup asisten VYRÉZTA' : badge ? 'Buka asisten VYRÉZTA, ada 1 pesan baru' : 'Buka asisten VYRÉZTA'}
        aria-expanded={open}
        aria-controls={controls}
      >
        <span className="cw-float">
          <svg className="cw-fab-svg" viewBox="130 68 1340 494" aria-hidden="true">
            <defs>
              <linearGradient id={`cwa${id}`} gradientUnits="userSpaceOnUse" x1="420" y1="60" x2="940" y2="148">
                <stop offset="0" stopColor="#990505" />
                <stop offset=".1" stopColor="#9B0909" />
                <stop offset=".3" stopColor="#A7241C" />
                <stop offset=".49" stopColor="#C86C54" />
                <stop offset=".63" stopColor="#E2A47E" />
                <stop offset=".85" stopColor="#F8D0A0" />
                <stop offset="1" stopColor="#FAD5A5" />
              </linearGradient>
              <linearGradient id={`cwb${id}`} gradientUnits="userSpaceOnUse" x1="667" y1="0" x2="1468" y2="0">
                <stop offset="0" stopColor="#F1EDE4" />
                <stop offset=".4" stopColor="#E6E2DA" />
                <stop offset=".75" stopColor="#CFCDC8" />
                <stop offset="1" stopColor="#BDBDBC" />
              </linearGradient>
              <linearGradient id={`cws${id}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".85" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id={`cwca${id}`}><path d={A} /></clipPath>
              <clipPath id={`cwcb${id}`}><path d={B} /></clipPath>
            </defs>
            <g className="cw-wings">
              <g className="cw-wa">
                <path d={A} fill={`url(#cwa${id})`} />
                <g clipPath={`url(#cwca${id})`}><g className="cw-sheen"><rect x="-120" y="40" width="190" height="560" transform="skewX(-22)" fill={`url(#cws${id})`} /></g></g>
              </g>
              <g className="cw-wb">
                <path d={B} fill={`url(#cwb${id})`} />
                <g clipPath={`url(#cwcb${id})`}><g className="cw-sheen"><rect x="-120" y="40" width="190" height="560" transform="skewX(-22)" fill={`url(#cws${id})`} /></g></g>
              </g>
            </g>
            <path className="cw-x cw-x1" pathLength="1" d="M690 190L910 440" />
            <path className="cw-x cw-x2" pathLength="1" d="M910 190L690 440" />
          </svg>
          <span className="cw-badge" aria-hidden="true">1</span>
        </span>
      </button>
    </div>
  );
}

function Thinking() {
  return (
    <div className="cw-msg bot cw-think" role="status" aria-label="Asisten sedang mencari jawaban">
      <VMark className="cw-think-mark" />
      <span>Mencari di data website<i>.</i><i>.</i><i>.</i></span>
    </div>
  );
}

/* ---------- Komponen utama ---------- */
let uid = 0;
const nid = () => `m${Date.now().toString(36)}${(uid++).toString(36)}`;

function loadStored() {
  try {
    const j = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
    if (j && Array.isArray(j.messages)) {
      return j.messages
        .filter((m) => m && m.text && (m.role === 'user' || m.role === 'assistant'))
        .map((m) => ({ ...m, text: stripEmoji(m.text, { emoticons: m.role === 'assistant' }) }))
        .filter((m) => m.text.trim())
        .slice(-30);
    }
  } catch (e) { /* diabaikan */ }
  return [];
}

export default function ChatWidget({ ready = true }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadStored);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingId, setTypingId] = useState(null);
  const [note, setNote] = useState('off'); // off | typing | shown | out
  const [badge, setBadge] = useState(false);
  const panelId = useId();
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const fabWrap = useRef(null);
  const abortRef = useRef(null);
  const stick = useRef(true);
  const noteTimers = useRef([]);

  /* simpan percakapan selama tab terbuka */
  useEffect(() => {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.filter((m) => !m.error).slice(-30).map(({ id, role, text, kind }) => ({ id, role, text, kind })) })); } catch (e) { /* penuh/diblokir */ }
  }, [messages]);

  /* notifikasi balon chat di dekat logo:
     - muncul di SETIAP halaman dibuka / di-refresh (tidak lagi dibatasi sekali per sesi)
     - mulai tepat setelah loader selesai (ready), jadi langsung terlihat begitu website terbuka
     - urutan: logo muncul -> balon "mengetik" -> isi pesan. Tombol X menutupnya sampai refresh berikutnya. */
  const clearNoteTimers = useCallback(() => {
    noteTimers.current.forEach(clearTimeout);
    noteTimers.current = [];
  }, []);
  const closeNote = useCallback(() => {
    clearNoteTimers();
    setNote((n) => (n === 'shown' ? 'out' : 'off'));
    noteTimers.current.push(setTimeout(() => setNote('off'), 460));
  }, [clearNoteTimers]);

  useEffect(() => {
    if (!ready) return undefined;
    const quick = prefersReducedMotion();
    const at = (fn, ms) => noteTimers.current.push(setTimeout(fn, ms));
    const t0 = quick ? 150 : 380;
    const typing = quick ? 0 : 800;
    at(() => { setBadge(true); setNote(quick ? 'shown' : 'typing'); }, t0);
    if (!quick) at(() => setNote('shown'), t0 + typing);
    at(closeNote, t0 + typing + 18000);
    return clearNoteTimers;
  }, [ready, closeNote, clearNoteTimers]);

  /* scroll ke bawah (hanya bila pengguna memang sedang di bawah) */
  const toBottom = useCallback((smooth = false) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
  }, []);
  const onScroll = () => {
    const el = listRef.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 70;
  };
  useLayoutEffect(() => { if (stick.current) toBottom(true); }, [messages, loading, toBottom]);
  useEffect(() => { if (open) { stick.current = true; requestAnimationFrame(() => toBottom(false)); } }, [open, toBottom]);

  /* buka: fokus ke kolom tulis (hanya perangkat dengan mouse; di HP keyboard tidak dipaksa muncul) */
  useEffect(() => {
    if (!open) return undefined;
    closeNote();
    setBadge(false);
    const fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
    const t = fine ? setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 380) : 0;
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* Esc menutup */
  useEffect(() => {
    if (!open) return undefined;
    const on = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        fabWrap.current?.querySelector('.cw-fab')?.focus({ preventScroll: true });
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  /* kirim ke server */
  const run = useCallback(async (history) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    const timer = setTimeout(() => ac.abort(), 32000);
    const payload = history.filter((m) => !m.error).slice(-8).map(({ role, text }) => ({ role, text: stripEmoji(text, { emoticons: role === 'assistant' }) }));
    let reply;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload }),
        signal: ac.signal,
      });
      let data = null;
      try { data = await res.json(); } catch (e) { /* bukan JSON */ }
      if (data && data.ok && data.reply) reply = { id: nid(), role: 'assistant', text: stripEmoji(data.reply, { emoticons: true }), kind: data.kind || 'answer', fresh: true };
      else reply = { id: nid(), role: 'assistant', error: true, text: (data && data.message) || 'Asisten sedang tidak bisa dihubungi. Coba lagi sebentar.' };
    } catch (e) {
      if (ac.signal.aborted && abortRef.current !== ac) { clearTimeout(timer); return; } // dibatalkan oleh percakapan baru
      reply = { id: nid(), role: 'assistant', error: true, text: ac.signal.aborted ? 'Jawabannya terlalu lama. Coba kirim ulang.' : 'Tidak bisa terhubung. Periksa koneksi internetmu lalu coba lagi.' };
    }
    clearTimeout(timer);
    if (abortRef.current !== ac) return;
    stick.current = true;
    setLoading(false);
    if (reply.fresh) setTypingId(reply.id);
    setMessages((cur) => [...cur, reply]);
  }, []);

  const send = useCallback((raw) => {
    const text = stripEmoji(String(raw == null ? input : raw)).trim();
    if (!text || loading) return;
    if (text.length > MAX_CHARS) return;
    const next = [...messages, { id: nid(), role: 'user', text }];
    stick.current = true;
    setMessages(next);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = '';
    run(next);
  }, [input, loading, messages, run]);

  const retry = () => {
    const cleaned = messages.filter((m) => !m.error);
    setMessages(cleaned);
    run(cleaned);
  };

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setTypingId(null);
    setMessages([]);
    setInput('');
    stick.current = true;
    try { sessionStorage.removeItem(STORE_KEY); } catch (e) { /* abaikan */ }
    inputRef.current?.focus({ preventScroll: true });
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };
  const grow = (e) => {
    const clean = stripEmoji(e.target.value); // emoji tidak pernah masuk ke kolom tulis
    if (clean !== e.target.value) e.target.value = clean;
    setInput(clean);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 108)}px`;
  };

  const closeOnMobile = () => { if (window.matchMedia && matchMedia('(max-width: 560px)').matches) setOpen(false); };

  const asked = useMemo(() => new Set(messages.filter((m) => m.role === 'user').map((m) => m.text.toLowerCase())), [messages]);
  const chips = messages.length ? SUGGESTIONS.filter((s) => !asked.has(s.toLowerCase())).slice(0, 6) : FIRST_CHIPS;
  const lastIsError = messages.length && messages[messages.length - 1].error;
  const left = MAX_CHARS - input.length;

  return (
    <div className="cw" ref={fabWrap}>
      <div className={`cw-scrim ${open ? 'on' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />

      <section className={`cw-panel ${open ? 'open' : ''}`} id={panelId} role="dialog" aria-label="Asisten VYRÉZTA" aria-hidden={!open}>
        <header className="cw-head">
          <svg className="cw-head-art" viewBox="130 68 1340 494" aria-hidden="true">
            <path d="M132 70H530L700 240H837L890 293L622 560Z" />
            <path d="M667 70H1468L978 560H768L963 366Z" />
          </svg>
          <VMark mono className="cw-head-mark" />
          <div className="cw-head-txt">
            <b>Asisten VYRÉZTA</b>
            <small>Dijawab dari data website</small>
          </div>
          <div className="cw-head-btns">
            <button type="button" onClick={reset} aria-label="Mulai percakapan baru" title="Percakapan baru" disabled={!messages.length && !loading}><I n="reset" size={17} /></button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup asisten" title="Tutup"><I n="close" size={19} /></button>
          </div>
        </header>

        <div className="cw-list" ref={listRef} onScroll={onScroll} role="log" aria-live="polite" aria-relevant="additions">
          <div className="cw-welcome">
            <p className="cw-hand">Halo, sahabat VYRÉZTA!</p>
            <p className="cw-lead">Aku menjawab dari isi website ini. Tanyakan soal Kimmy, project, merchandise, atau cara bergabung.</p>
            {!messages.length && (
              <div className="cw-chips first" role="group" aria-label="Pertanyaan cepat">
                {chips.map((c, i) => (
                  <button key={c} type="button" className="cw-chip" style={{ '--i': i }} onClick={() => send(c)}>{c}</button>
                ))}
              </div>
            )}
          </div>

          {messages.map((m) => (
            <div key={m.id} className={`cw-msg ${m.role === 'user' ? 'user' : 'bot'} ${m.kind === 'refusal' ? 'refusal' : ''} ${m.error ? 'err' : ''}`}>
              {m.role === 'user' || m.error ? (
                <p>{m.text}</p>
              ) : (
                <Typed
                  text={m.text}
                  animate={m.fresh && typingId === m.id}
                  onTick={() => { if (stick.current) toBottom(false); }}
                  onDone={() => { if (typingId === m.id) setTypingId(null); }}
                  onLink={closeOnMobile}
                />
              )}
              {m.error && m.id === messages[messages.length - 1].id && (
                <button type="button" className="cw-retry" onClick={retry}><I n="retry" size={14} />Coba lagi</button>
              )}
            </div>
          ))}
          {loading && <Thinking />}
        </div>

        {!loading && !lastIsError && messages.length > 0 && chips.length > 0 && (
          <div className="cw-chips row" role="group" aria-label="Pertanyaan cepat">
            {chips.map((c) => <button key={c} type="button" className="cw-chip" onClick={() => send(c)}>{c}</button>)}
          </div>
        )}

        <form className="cw-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <div className="cw-field">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={grow}
              onKeyDown={onKey}
              placeholder="Tulis pertanyaanmu…"
              aria-label="Pertanyaan untuk asisten VYRÉZTA"
              maxLength={MAX_CHARS + 40}
              enterKeyHint="send"
            />
            {left < 100 && <span className={`cw-count ${left < 0 ? 'over' : ''}`}>{left}</span>}
          </div>
          <button type="submit" className="cw-send" aria-label="Kirim" disabled={!input.trim() || loading || left < 0}><I n="send" size={19} w={2.6} /></button>
        </form>
        <p className="cw-foot">Jawaban dibuat AI dari data website dan bisa keliru. Untuk info resmi, cek halaman terkait.</p>
      </section>

      <Launcher
        open={open}
        ready={ready}
        badge={badge}
        note={note}
        noteText={messages.length ? 'Mau lanjut bertanya? Aku siap membantu.' : 'Halo! Ada yang ingin kamu tanyakan seputar Kimmy dan VYRÉZTA?'}
        onClick={() => setOpen((v) => !v)}
        onNoteOpen={() => setOpen(true)}
        onNoteClose={closeNote}
        controls={panelId}
      />
    </div>
  );
}
