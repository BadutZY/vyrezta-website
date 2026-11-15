/* Vercel Serverless Function  ->  GET /api/sosmed
   Postingan terbaru Kimmy di X & TikTok dari JKT48 Connect.
   Seluruh logika ada di server/social.js. API key dibaca dari Environment Variables Vercel,
   tidak pernah sampai ke browser. */
import { handleSosmed } from '../server/social.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const out = await handleSosmed(process.env);
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ ok: false, posts: {}, message: e && e.message ? e.message : 'Server error' });
  }
}
