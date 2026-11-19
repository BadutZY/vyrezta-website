// ============================================================
//  Bagian "Social Media" di halaman About Kimmy (X & TikTok).
//
//  OTOMATIS: postingan paling baru Kimmy diambil dari JKT48 Connect API lewat /api/sosmed
//  (server/social.js; hook src/pages/about/kimmy/js/social.js). Tidak perlu mengisi apa pun di file ini.
//  Embed dibuat dari link postingan, dan tinggi kartu mengikuti ukuran embed.
//
//  File ini hanya CADANGAN: dipakai selama data otomatis belum ada (mis. API key belum diatur,
//  kuota habis, atau akun belum punya postingan terarsip). Isi `url` bila ingin ada cadangan manual:
//    X      : https://x.com/akun/status/1234567890
//    TikTok : https://www.tiktok.com/@akun/video/1234567890
//  Kosongkan ('') untuk menampilkan kotak placeholder.
//  Instagram & Threads tidak dipakai karena akunnya tidak bisa di-embed.
// ============================================================

export const socialPlatforms = [
  { platform: 'x', label: 'X' },
  { platform: 'tiktok', label: 'TikTok' },
];

export const socialPosts = [
  { platform: 'x', label: 'X', url: 'https://x.com/Kimmy_JKT48/status/2120887977962578260', html: '' },
  { platform: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@jkt48.kimmy/video/7682698749793160468', html: '' },
];
