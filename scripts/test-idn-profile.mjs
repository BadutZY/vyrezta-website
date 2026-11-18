// Pemeriksa scraping followers dan following IDN (halaman profil publik).
// Jalankan:  node scripts/test-idn-profile.mjs [username]
// Contoh:    node scripts/test-idn-profile.mjs jkt48_kimmy
// Tidak butuh API key. Menampilkan angka yang terbaca dan dari jalur mana. Bila kosong, menampilkan
// cuplikan teks "follow" dari halaman supaya pola di server/live.js (FOLLOWER_KEY, FOLLOWING_KEY) bisa disesuaikan.
import { scrapeIdnProfile, extractIdnStats } from '../server/live.js';

const username = process.argv[2] || 'jkt48_kimmy';
console.log(`Membuka https://www.idn.app/${username} ...`);

try {
  const r = await scrapeIdnProfile(username);
  console.log(`HTTP ${r.status}, ${r.bytes} karakter`);
  console.log('Followers :', r.followers ?? '(tidak ditemukan)');
  console.log('Following :', r.following ?? '(tidak ditemukan)');
  console.log('Jalur     :', r.via ?? '-');
  if (r.followers == null || r.following == null) {
    const res = await fetch(`https://www.idn.app/${encodeURIComponent(username)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'id-ID,id;q=0.9' },
    });
    const html = (await res.text()).replace(/\\"/g, '"');
    const hits = [];
    const re = /follow/gi;
    let m;
    while ((m = re.exec(html)) && hits.length < 8) {
      hits.push(html.slice(Math.max(0, m.index - 60), m.index + 90).replace(/\s+/g, ' '));
      re.lastIndex = m.index + 90;
    }
    console.log('\nCuplikan sekitar kata "follow" (untuk menyesuaikan pola):');
    if (!hits.length) console.log('  (tidak ada. Halaman kemungkinan dirender di browser dan perlu pendekatan lain)');
    hits.forEach((h, i) => console.log(`  ${i + 1}. ...${h}...`));
    // extractIdnStats dipakai ulang di atas lewat scrapeIdnProfile; baris berikut hanya menjaga import tetap terpakai
    void extractIdnStats;
  }
} catch (e) {
  console.log('GAGAL:', e && e.message ? e.message : e);
  process.exitCode = 1;
}
