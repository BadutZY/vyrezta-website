/* Vercel Serverless Function  ->  GET /api/replay
   Seluruh logika ada di server/replay.js. API key dibaca dari Environment Variables Vercel
   (YOUTUBE_API_KEY) dan tidak pernah sampai ke browser. */
import { handleReplay } from '../server/replay.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const out = await handleReplay(process.env);
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ ok: false, items: { idn: null, showroom: null }, errors: {}, meta: { error: e && e.message ? e.message : 'Server error' } });
  }
}
