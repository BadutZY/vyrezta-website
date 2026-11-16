/* Vercel Serverless Function  ->  GET /api/news            (daftar berita, ?page=&perpage=)
                               ->  GET /api/news?id=<id>    (detail berita)
   Seluruh logika ada di server/news.js. API key dibaca dari Environment Variables Vercel
   dan tidak pernah sampai ke browser. */
import { handleNews } from '../server/news.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const out = await handleNews(process.env, req.query || {});
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ ok: false, items: [], message: 'Server error' });
  }
}
