/* Vercel Edge Function  ->  GET /api/hls?u=<base64url>
   Proxy HLS (lihat server/hls.js). Edge runtime = tanpa cold start, cocok untuk segmen video. */
import { handleHls } from '../server/hls.js';

export const config = { runtime: 'edge' };

export default function handler(request) {
  return handleHls(request);
}
