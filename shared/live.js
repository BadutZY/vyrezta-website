/* ---------------------------------------------------------------
   Pengaturan halaman Streaming (IDN Live + Showroom).
   Dipakai server (server/live.js) dan browser.

   AKUN YANG DITAMPILKAN
   - Default: Kimmy (Victoria Kimberly). Dicocokkan ke nama, username IDN, room-url-key Showroom,
     dan slug. Untuk testing dengan member lain, isi LIVE_MEMBERS atau ganti DEFAULT_TARGETS,
     DEFAULT_LABEL, dan DEFAULT_PROFILE di bawah.
   - Ganti TANPA mengubah kode: isi LIVE_MEMBERS di .env.local / Environment Variables Vercel
       LIVE_MEMBERS=victoria-kimberly
       LIVE_MEMBERS=fiony,gracie            (beberapa akun, pisahkan koma)
       LIVE_MEMBERS=*                       (SEMUA member yang sedang live, cocok untuk testing)
---------------------------------------------------------------- */
export const DEFAULT_TARGETS = ['victoria-kimberly', 'jkt48_kimmy', 'JKT48_Kimmy', 'Kimmy', 'Victoria Kimberly'];
export const DEFAULT_LABEL = 'Kimmy';

export const PLATFORMS = {
  idn: { id: 'idn', name: 'IDN Live', short: 'IDN', home: 'https://www.idn.app', icon: '/images/icons/idn-live.png' },
  showroom: { id: 'showroom', name: 'Showroom', short: 'SR', home: 'https://www.showroom-live.com', icon: '/images/icons/showroom.png' },
};

/* ---------------------------------------------------------------
   PROFIL MEMBER di kartu atas halaman Streaming (tampil saat offline maupun online).
   Ikut berganti bersama akun di atas. Semua field opsional dan bisa ditimpa lewat ENV:
     LIVE_NAME, LIVE_PHOTO, LIVE_IDN_USERNAME, LIVE_SHOWROOM_KEY, LIVE_MEMBER_SLUG
   - memberSlug    : slug member di JKT48 Connect (untuk GET /api/member/:slug). Kimmy: victoria-kimberly
   - idnUsername   : username IDN Live (untuk tombol Kunjungi Profil dan statistik)
   - showroomKey   : room_url_key Showroom (untuk tombol Kunjungi Profil, foto, followers, room level)
   - photo         : foto profil di kartu atas. SELALU foto lokal dari folder public (bukan thumbnail live).
                     Thumbnail siaran hanya tampil di kartu platform (bagian bawah) saat member live.
                     Contoh: '/images/gallery/kimmy13.jfif'
---------------------------------------------------------------- */
export const DEFAULT_PROFILE = {
  name: 'Kimmy',
  fullName: 'Victoria Kimberly',
  group: 'JKT48 Member',
  memberSlug: 'victoria-kimberly',
  idnUsername: 'jkt48_kimmy',
  showroomKey: 'JKT48_Kimmy',
  photo: '/images/gallery/kimmy13.jfif',
};

/* ---------------------------------------------------------------
   REPLAY LIVE (bagian bawah halaman Streaming)
   Diambil dari kanal YouTube "JKT48 Live" lewat YouTube Data API v3 (server/replay.js).
   Hanya 1 video TERBARU dari masing-masing playlist; otomatis ikut berubah saat playlist bertambah.
   Ganti playlist tanpa mengubah kode: REPLAY_IDN_PLAYLIST / REPLAY_SHOWROOM_PLAYLIST di ENV
   (boleh ID playlist atau link playlist lengkap).
---------------------------------------------------------------- */
export const REPLAY_CHANNEL = 'JKT48 Live';
export const REPLAY_PLAYLISTS = {
  idn: { id: 'PLfEpwox-vkk46x1M2ZWYba-uMDu-9d9BO', url: 'https://www.youtube.com/playlist?list=PLfEpwox-vkk46x1M2ZWYba-uMDu-9d9BO' },
  showroom: { id: 'PLfEpwox-vkk68ceU2bCtgrKHcC2coH4XD', url: 'https://www.youtube.com/playlist?list=PLfEpwox-vkk68ceU2bCtgrKHcC2coH4XD' },
};

export const idnProfileUrl = (username) => (username ? `https://www.idn.app/${encodeURIComponent(username)}` : PLATFORMS.idn.home);
export const showroomProfileUrl = (key) => (key ? `https://www.showroom-live.com/r/${encodeURIComponent(key)}` : PLATFORMS.showroom.home);

export const norm = (v) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9]/g, '');

/** "a, b ; c" -> ['a','b','c'] */
export function parseTargets(text) {
  return String(text || '').split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
}
