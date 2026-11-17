/* Vercel Serverless Function  ->  POST /api/chat
   Body: { messages: [{ role: 'user' | 'assistant', text: '...' }, ...] }
   Seluruh logika ada di server/chat.js. GEMINI_API_KEY dibaca dari Environment Variables Vercel
   (Project -> Settings -> Environment Variables) dan tidak pernah sampai ke browser. */
import { handleChat } from '../server/chat.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, code: 'METHOD', message: 'Method not allowed' });
  }
  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = null; }
    }
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = fwd || (req.socket && req.socket.remoteAddress) || 'anon';
    const out = await handleChat(process.env, body, { ip });
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    return res.status(out.status).json(out.body);
  } catch (e) {
    console.error('[chat] error', e && e.message ? e.message : e);
    return res.status(500).json({ ok: false, code: 'SERVER', message: 'Asisten sedang bermasalah. Coba lagi nanti.' });
  }
}
