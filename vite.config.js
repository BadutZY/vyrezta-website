import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Saat `npm run dev`, Vite tidak menjalankan folder /api milik Vercel.
 * Plugin ini menyajikan GET /api/jadwal memakai kode server yang SAMA (server/jkt48.js),
 * dengan membaca .env / .env.local. Variabel tanpa awalan VITE_ tidak pernah masuk ke bundle browser.
 * (GET /api/sosmed ada di plugin `sosmedApi` di bawah, dengan cara yang sama.)
 */
function jadwalApi(mode) {
  return {
    name: 'vyrezta-jadwal-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/jadwal', async (req, res) => {
        try {
          const { handleJadwal } = await server.ssrLoadModule('/server/jkt48.js');
          const out = await handleJadwal(env);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, items: [], message: e && e.message ? e.message : 'Server error' }));
        }
      });
    },
  };
}

/** GET /api/sosmed (postingan terbaru Kimmy di X, TikTok) memakai server/social.js. */
function sosmedApi(mode) {
  return {
    name: 'vyrezta-sosmed-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/sosmed', async (req, res) => {
        try {
          const { handleSosmed } = await server.ssrLoadModule('/server/social.js');
          const out = await handleSosmed(env);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, posts: {}, message: e && e.message ? e.message : 'Server error' }));
        }
      });
    },
  };
}

/** GET /api/live (status live IDN & Showroom) memakai server/live.js. */
function liveApi(mode) {
  return {
    name: 'vyrezta-live-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/live', async (req, res) => {
        try {
          const { handleLive } = await server.ssrLoadModule('/server/live.js');
          const query = Object.fromEntries(new URL(req.url || '/', 'http://localhost').searchParams);
          const out = await handleLive(env, query);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, items: [], meta: { error: e && e.message ? e.message : 'Server error' } }));
        }
      });
    },
  };
}

/** GET /api/replay (replay live dari playlist YouTube JKT48 Live) memakai server/replay.js. */
function replayApi(mode) {
  return {
    name: 'vyrezta-replay-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/replay', async (req, res) => {
        try {
          const { handleReplay } = await server.ssrLoadModule('/server/replay.js');
          const out = await handleReplay(env);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, items: { idn: null, showroom: null }, errors: {}, meta: { error: e && e.message ? e.message : 'Server error' } }));
        }
      });
    },
  };
}

/** GET /api/hls (proxy HLS untuk pemutar Streaming) memakai server/hls.js. */
function hlsApi() {
  return {
    name: 'vyrezta-hls-proxy',
    configureServer(server) {
      server.middlewares.use('/api/hls', async (req, res) => {
        try {
          const { handleHls } = await server.ssrLoadModule('/server/hls.js');
          const request = new Request(`http://${req.headers.host || 'localhost'}/api/hls${(req.url || '').replace(/^\/?/, '')}`, {
            method: req.method,
            headers: req.headers.range ? { range: req.headers.range } : {},
          });
          const out = await handleHls(request);
          res.statusCode = out.status;
          out.headers.forEach((v, k) => res.setHeader(k, v));
          if (!out.body) return res.end();
          const { Readable } = await import('node:stream');
          const stream = Readable.fromWeb(out.body);
          res.on('close', () => stream.destroy());
          stream.on('error', () => res.end());
          stream.pipe(res);
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, message: e && e.message ? e.message : 'Server error' }));
        }
      });
    },
  };
}

/** GET /api/youtube (metadata video Featured Videos) memakai server/youtube.js. */
function youtubeApi(mode) {
  return {
    name: 'vyrezta-youtube-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/youtube', async (req, res) => {
        try {
          const { handleYouTube } = await server.ssrLoadModule('/server/youtube.js');
          const query = Object.fromEntries(new URL(req.url || '/', 'http://localhost').searchParams);
          const out = await handleYouTube(env, query);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, items: {}, message: 'Server error' }));
        }
      });
    },
  };
}

/** GET /api/news (daftar & detail berita JKT48 Connect) memakai server/news.js. */
function newsApi(mode) {
  return {
    name: 'vyrezta-news-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/news', async (req, res) => {
        try {
          const { handleNews } = await server.ssrLoadModule('/server/news.js');
          const query = Object.fromEntries(new URL(req.url || '/', 'http://localhost').searchParams);
          const out = await handleNews(env, query);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(out.body));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, items: [], message: 'Server error' }));
        }
      });
    },
  };
}

/** GET /api/media (proxy gambar berita jkt48.com) memakai server/media.js. */
function mediaApi() {
  return {
    name: 'vyrezta-media-proxy',
    configureServer(server) {
      server.middlewares.use('/api/media', async (req, res) => {
        try {
          const { handleMedia } = await server.ssrLoadModule('/server/media.js');
          const request = new Request(`http://${req.headers.host || 'localhost'}/api/media${req.url || ''}`, { method: req.method });
          const out = await handleMedia(request);
          res.statusCode = out.status;
          out.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(req.method === 'HEAD' ? undefined : Buffer.from(await out.arrayBuffer()));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, message: 'Server error' }));
        }
      });
    },
  };
}

/** POST /api/chat (chatbot Gemini) memakai server/chat.js. GEMINI_API_KEY dibaca dari .env (tanpa awalan VITE_). */
function chatApi(mode) {
  return {
    name: 'vyrezta-chat-api',
    configureServer(server) {
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/chat', async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(body));
        };
        if (req.method !== 'POST') return send(405, { ok: false, code: 'METHOD', message: 'Method not allowed' });
        try {
          let raw = '';
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 64_000) return send(413, { ok: false, code: 'BAD_REQUEST', message: 'Pesan terlalu besar.' });
          }
          let body = null;
          try { body = JSON.parse(raw || 'null'); } catch (e) { body = null; }
          const { handleChat } = await server.ssrLoadModule('/server/chat.js');
          const out = await handleChat(env, body, { ip: req.socket && req.socket.remoteAddress });
          send(out.status, out.body);
        } catch (e) {
          console.error('[chat] error', e && e.message ? e.message : e);
          send(500, { ok: false, code: 'SERVER', message: 'Asisten sedang bermasalah. Coba lagi nanti.' });
        }
      });
    },
  };
}

/**
 * Menyisipkan CSS utama langsung ke dalam index.html saat build (<style>), menggantikan <link rel="stylesheet">.
 * Dengan begitu browser tidak perlu menunggu satu permintaan jaringan lagi sebelum bisa menggambar halaman
 * (audit "Permintaan pemblokiran render" di PageSpeed). Hanya CSS beranda; CSS halaman lain tetap file terpisah.
 */
function inlineMainCss() {
  return {
    name: 'vyrezta-inline-main-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx || !ctx.bundle) return html;
        return html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (tag, href) => {
          const asset = ctx.bundle[href.replace(/^\//, '')];
          if (!asset || asset.type !== 'asset') return tag;
          const css = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString('utf8');
          return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;
        });
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), inlineMainCss(), jadwalApi(mode), sosmedApi(mode), liveApi(mode), replayApi(mode), youtubeApi(mode), newsApi(mode), mediaApi(), hlsApi(), chatApi(mode)],
  base: '/',
}));