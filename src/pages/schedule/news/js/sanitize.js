/* ============================================================================
   Sanitizer isi berita (HTML dari jkt48.com / JKT48 Connect)

   Isi berita adalah HTML dari pihak luar, jadi TIDAK PERNAH dipasang apa adanya. Pendekatannya allowlist:
   DOM hasil parse (dokumen inert, script tidak jalan) ditelusuri, lalu hanya tag & atribut yang
   diizinkan yang disalin ke DOM baru. Tidak memakai pustaka tambahan (lockfile proyek tetap sama).

   - script / style / form / svg / event handler / style inline / class / id  -> dibuang
   - <a>: hanya http(s), mailto, tel; selalu target=_blank + rel aman
   - <img>: hanya http(s); gambar jkt48.com lewat proxy /api/media; lazy-load
   - <iframe>: hanya embed YouTube
   - <table>: dibungkus supaya bisa di-scroll di HP
   Mengembalikan { html, text, images }.
============================================================================ */
import { absUrl, proxyImage } from '../../../../../shared/news.js';

const ALLOWED = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup',
  'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'q', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'hr', 'span', 'div', 'pre', 'code', 'iframe', 'section', 'article',
]);
// dibuang BESERTA isinya
const DROP = new Set(['script', 'style', 'noscript', 'template', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'option', 'link', 'meta', 'svg', 'math', 'head', 'title', 'base', 'video', 'audio', 'canvas', 'applet', 'frame', 'frameset']);
const HEADING = { h1: 'h2', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h4', h6: 'h4' };
const YT_HOST = /^(www\.)?(youtube\.com|youtube-nocookie\.com)$/i;

const MAX_DEPTH = 40;

function safeHref(v) {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^mailto:|^tel:/i.test(s)) return s.slice(0, 300);
  if (s.startsWith('#')) return ''; // anchor internal berita asli tidak berlaku di sini
  return absUrl(s);
}

function youtubeEmbed(src) {
  const abs = absUrl(src, 'https://www.youtube.com');
  if (!abs) return '';
  try {
    const u = new URL(abs);
    if (!YT_HOST.test(u.hostname) || !u.pathname.startsWith('/embed/')) return '';
    u.protocol = 'https:';
    return u.toString();
  } catch (e) {
    return '';
  }
}

function plainToHtml(text) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function sanitizeNewsHtml(input) {
  const out = { html: '', text: '', images: [] };
  let src = String(input == null ? '' : input);
  if (!src.trim() || typeof DOMParser === 'undefined') return out;
  if (!/<[a-z][\s\S]*>/i.test(src)) src = plainToHtml(src);

  const doc = new DOMParser().parseFromString(`<!doctype html><body>${src}`, 'text/html');
  const root = doc.createElement('div'); // dibuat di dokumen inert: gambar tidak ikut diunduh saat disanitasi

  const walk = (node, parent, depth) => {
    if (depth > MAX_DEPTH) return;
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) { // teks
        parent.appendChild(doc.createTextNode(child.nodeValue));
        continue;
      }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName.toLowerCase();
      if (DROP.has(tag)) continue;
      if (!ALLOWED.has(tag)) { walk(child, parent, depth + 1); continue; } // tag tak dikenal: ambil isinya saja

      if (tag === 'img') {
        const raw = child.getAttribute('src') || child.getAttribute('data-src') || child.getAttribute('data-original') || '';
        const abs = absUrl(raw);
        if (!abs) continue;
        const img = doc.createElement('img');
        img.src = proxyImage(abs);
        img.alt = (child.getAttribute('alt') || '').slice(0, 300);
        img.loading = 'lazy';
        img.decoding = 'async';
        img.setAttribute('referrerpolicy', 'no-referrer');
        parent.appendChild(img);
        out.images.push(img.src);
        continue;
      }

      if (tag === 'iframe') {
        const src2 = youtubeEmbed(child.getAttribute('src'));
        if (!src2) continue;
        const wrap = doc.createElement('div');
        wrap.className = 'nd-embed';
        const fr = doc.createElement('iframe');
        fr.src = src2;
        fr.title = (child.getAttribute('title') || 'Video YouTube').slice(0, 120);
        fr.loading = 'lazy';
        fr.allowFullscreen = true;
        fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        fr.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen');
        wrap.appendChild(fr);
        parent.appendChild(wrap);
        continue;
      }

      const name = HEADING[tag] || (tag === 'section' || tag === 'article' ? 'div' : tag);
      const el = doc.createElement(name);

      if (tag === 'a') {
        const href = safeHref(child.getAttribute('href'));
        if (!href) { walk(child, parent, depth + 1); continue; } // tanpa href aman: jadi teks biasa
        el.setAttribute('href', href);
        if (!/^mailto:|^tel:/i.test(href)) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer nofollow');
        }
      } else if (tag === 'td' || tag === 'th') {
        for (const a of ['colspan', 'rowspan']) {
          const n = parseInt(child.getAttribute(a), 10);
          if (n > 1 && n <= 20) el.setAttribute(a, String(n));
        }
      }

      walk(child, el, depth + 1);

      if (tag === 'table') {
        const wrap = doc.createElement('div');
        wrap.className = 'nd-tablewrap';
        wrap.appendChild(el);
        parent.appendChild(wrap);
      } else {
        parent.appendChild(el);
      }
    }
  };
  walk(doc.body, root, 0);

  // rapikan: paragraf kosong, <br> beruntun, pembungkus kosong
  root.querySelectorAll('p, div, span, li, blockquote, h2, h3, h4').forEach((el) => {
    if (!el.textContent.replace(/[\s\u00a0]+/g, '') && !el.querySelector('img, iframe, table, hr, br')) el.remove();
  });
  root.querySelectorAll('br + br + br').forEach((br) => br.remove());
  root.querySelectorAll('p > br:first-child, p > br:last-child').forEach((br) => br.remove());

  out.html = root.innerHTML;
  out.text = root.textContent.replace(/\s+/g, ' ').trim();
  return out;
}
