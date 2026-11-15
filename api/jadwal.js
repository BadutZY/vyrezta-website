/* Vercel Serverless Function  ->  GET /api/jadwal
   Seluruh logika ada di server/jkt48.js. API key dibaca dari Environment Variables Vercel,
   tidak pernah sampai ke browser. */
import { handleJadwal } from '../server/jkt48.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const out = await handleJadwal(process.env);
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ ok: false, items: [], message: e && e.message ? e.message : 'Server error' });
  }
}
