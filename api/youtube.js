/* Vercel Serverless Function  ->  GET /api/youtube?ids=ID1,ID2
   Logika ada di server/youtube.js. API key dibaca dari Environment Variables Vercel
   (YOUTUBE_API_KEY) dan tidak pernah sampai ke browser. */
import { handleYouTube } from '../server/youtube.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const out = await handleYouTube(process.env, req.query || {});
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ ok: false, items: {}, message: 'Server error' });
  }
}
