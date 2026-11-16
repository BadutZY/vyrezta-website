/* Vercel Edge Function  ->  GET /api/media?url=<url gambar jkt48.com>
   Proxy gambar berita (lihat server/media.js). Edge runtime = tanpa cold start. */
import { handleMedia } from '../server/media.js';

export const config = { runtime: 'edge' };

export default function handler(request) {
  return handleMedia(request);
}
