// ============================================================
//  VYRÉZTA – semua konten website ada di file ini.
//  Ganti teks, tanggal, tautan, dan gambar di sini tanpa
//  perlu menyentuh komponen.
// ============================================================

export const site = {
  name: 'VYRÉZTA',
  tagline: 'Fanbase',
  established: 'Est. 2023',
  heroImages: [
    '/home/fotos/kimmy-home1.webp',
    '/home/fotos/kimmy-home2.webp',
    '/home/fotos/kimmy-home3.webp'
  ],
  joinLink: 'https://docs.google.com/forms/d/e/1FAIpQLScaAiTa0MDBkZwvG2Dg0TnivoYh_Z8OOk5lvNvc_m2MA7IA5g/closedform',
  judul: 'Kimmy Moment',
  desc: 'Jikou Kimmy sejak Trainee',
  momentsVideo: '/home/videos/jikou-kimmy.mp4',
  momentsVideoMobile: '/home/videos/jikou-kimmy-mobile.mp4',
  // Foto pengganti selama video Kimmy Moment masih loading. Taruh fotonya di folder public/home/fotos/ dengan nama persis seperti ini.
  // Desktop / layar mendatar (disarankan 16:9, mis. 1920x1080) dan Mobile / layar tegak (disarankan 9:16, mis. 1080x1920).
  // Jika file mobile belum ada, otomatis memakai foto desktop. Jika keduanya belum ada, yang tampil tetap latar merah seperti biasa.
  momentsPoster: '/home/fotos/kimmy-moment-desktop.webp',
  momentsPosterMobile: '/home/fotos/kimmy-moment-mobile.webp',
  socials: [
    { id: 'x', label: 'X', href: 'https://x.com/VYREZTA' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/vyrezta/' },
    { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@vyrezta_id' }
  ],
};

// Header: Home + About (dropdown) + Project (dropdown). Tambah menu baru di sini.
// `to` = nama route (lihat ROUTE_PATH di hooks.js). `soon: true` = belum tersedia.
export const navItems = [
  { id: 'home', label: 'Home', to: 'home' },
  {
    id: 'about',
    label: 'About',
    children: [
      { label: 'About Kimmy', desc: 'Profil, perjalanan, dan milestone', to: 'about-kimmy' },
      { label: 'About VYRÉZTA', desc: 'Tentang fanbase, keanggotaan, dan aturan', to: 'about-vyrezta' },
    ],
  },
  {
    id: 'project',
    label: 'Project',
    children: [
      { label: '#P1nn4clePursuit', desc: 'Perjalanan tanpa henti menuju puncak', to: 'project-pinnacle' },
      { label: '#SaishoNoRamune', desc: 'Ramune pertama dalam hidupmu', to: 'project-saisho' },
      { label: '#Vishalarasa', desc: 'Rasa yang luas dan mendalam', to: 'project-vishalarasa' },
      { label: '#Aurora100kmAway', desc: 'Perjalanan Kimmy menuju cahaya', to: 'project-aurora' },
      { label: '#NaluraXVI', desc: 'De Anima Lenta, perayaan senja', to: 'project-nalura' },
    ],
  },
  { id: 'gallery', label: 'Gallery', to: 'gallery' },
  {
    id: 'merch',
    label: 'Merchandise',
    groups: [
      { id: 'vyrezta', label: 'VYRÉZTA' },
      { id: 'jkt48', label: 'JKT48' },
    ],
    children: [
      { group: 'vyrezta', label: 'Feed Me', desc: 'Merchandise pertama, penuh kelucuan', to: 'merch-feedme' },
      { group: 'vyrezta', label: 'Stay Alive', desc: 'Merchandise kedua, tetap bertahan bersama', to: 'merch-stayalive' },
      { group: 'jkt48', label: 'Birthday T-Shirt 2026', desc: 'Birthday T-Shirt 2026, merchandise resmi JKT48', to: 'merch-birthday' },
    ],
  },
  {
    id: 'jadwal',
    label: 'Schedule',
    children: [
      { label: 'Schedule', desc: 'Jadwal theater show & event Kimmy', to: 'jadwal' },
      { label: 'Streaming', desc: 'Tonton live IDN & Showroom di sini', to: 'streaming' },
      { label: 'News', desc: 'Berita & pengumuman resmi JKT48', to: 'news', also: ['news-detail'] },
    ],
  },
];

export const heroSlides = [
  { tag: 'Fanbase', title: 'Satu sayap' },
  { tag: 'Komunitas', title: 'Seribu suara' },
  { tag: 'Perjalanan', title: 'Tanpa batas' },
];


export const stats = [
  { value: 100, suffix: '+', label: 'Anggota komunitas' },
  { value: 20, suffix: '+', label: 'Kegiatan terlaksana' },
  { value: 100, suffix: '+', label: 'Karya fans' },
  { value: 5, suffix: '+', label: 'Program aktif' },
];

export const announcement = {
  badge: 'Pengumuman utama',
  video: '/home/videos/vyrezta.mp4', // ganti dengan path mp4 milikmu (di folder public)
  poster: '/home/videos/vyrezta-poster.webp', // gambar sampul video (supaya video 9 MB tidak diunduh sebelum diputar)
  ratio: '16 / 9', // bentuk bingkai video; video kamu 4:3, isi '4 / 3' kalau ingin tanpa bar hitam di kiri-kanan
  title: 'Perubahan dari GROVY menjadi VYRÉZTA',
  body:
    'Memperkenalkan: VYRÉZTA Dunia mode, gaya hidup, dan inspirasi utama kita, Victoria Kimberly. Di mana keanggunan abadi bertemu dengan visi khas l \'art de vivre. Lebih dari sekadar estetika, duniamu sendiri. Bienvenue dans l \'univers de VYRÉZTA.',
  date: '23 Oktober 2026',
  place: 'Tiktok',
  selengkapnya: 'https://www.tiktok.com/@vyrezta_id/video/7699809523128782100'
};

export const quickLinks = [
  { title: 'Daftar Member', desc: 'Gabung keluarga VYRÉZTA', target: 'gabung', icon: 'users' },
  { title: 'Gallery', desc: 'Foto - foto kimmy', target: 'gallery', icon: 'image' },
  { title: 'Tentang Kami', desc: 'Deskripsi VYRÉZTA', target: 'jelajah', icon: 'flame' },
];

/* ---------------------------------------------------------------
   KARTU "EKSPLORASI SELURUH SUDUT"
   Atur tombol "Buka halaman" lewat field `link` (opsional) di tiap kartu:

   1) Website lain      → link: 'https://youtube.com/@namakamu'
                          (otomatis terbuka di tab baru)
   2) Halaman di web ini → link: 'gallery'   (nama route, lihat daftar di bawah)
   3) Halaman + section → link: 'about-kimmy#videos'
   4) Section beranda   → link: '#kalender'  (id section di halaman utama)
   5) Dikosongkan       → muncul popup "halaman sedang disiapkan"

   Nama route yang tersedia (dari src/common/hooks/hooks.js → ROUTE_PATH):
   home, about-kimmy, about-vyrezta, project-pinnacle, project-saisho,
   project-vishalarasa, project-aurora, project-nalura, gallery, jadwal, streaming, gabung,
   merch-feedme, merch-stayalive, merch-birthday

   Opsional: linkLabel: 'Tonton sekarang' untuk mengganti teks tombol.
---------------------------------------------------------------- */
export const corners = [
  { kicker: 'Perjalanan', title: 'Milestone', desc: 'Jejak langkah perjalanan karier dari awal hingga hari ini.', icon: 'flag', tone: 'crimson', link: 'about-kimmy' },
  { kicker: 'Foto', title: 'Galeri Foto', desc: 'Koleksi foto berkualitas tinggi momen panggung, event, dan keseharian.', icon: 'image', tone: 'light', link: 'gallery' },
  { kicker: 'Merch', title: 'Merchandise', desc: 'Kaos dan merchandise resmi VYRÉZTA.', icon: 'shirt', tone: 'dark', link: 'merch-feedme' },
  { kicker: 'Project', title: 'Project', desc: 'Project yang kami buat untuk Kimmy.', icon: 'camera', tone: 'light', link: 'project-nalura' },
  { kicker: 'Anggota', title: 'Gabung VYRÉZTA', desc: 'Bergabung bersama kami.', icon: 'users', tone: 'dark', link: 'gabung' },
];


export const news = [
  {
    tag: 'Pernyataan resmi',
    date: '4 November 2026',
    title: 'Pernyataan VYRÉZTA mengenai privasi dan batasan personal',
    body:
      'Kami memahami antusiasme teman-teman dalam mengikuti berbagai aktivitas. Namun penting untuk diingat bahwa tidak semua hal yang kita temukan di media sosial perlu menjadi konsumsi publik. Setiap individu memiliki ruang personal dan hak untuk menentukan apa yang dibagikan.',
  },
  {
    tag: 'Resmi',
    date: '21 Juli 2026',
    title: 'Laporan kas semester pertama',
    body:
      'Transparansi adalah fondasi komunitas ini. Laporan pemasukan dan pengeluaran kas semester pertama kini dapat dibaca oleh seluruh anggota, lengkap dengan rincian program yang didanai.',
  },
  {
    tag: 'Panduan',
    date: '2 Juni 2026',
    title: 'Panduan etika mendukung bersama',
    body:
      'Mendukung dengan baik berarti menghormati sesama pendukung, menjaga bahasa, dan tidak menyebarkan informasi yang belum terverifikasi. Berikut panduan singkat yang berlaku untuk seluruh ruang komunitas.',
  },
  {
    tag: 'Event',
    date: '19 Mei 2026',
    title: 'Keanggotaan gelombang pertama dibuka',
    body:
      'Pendaftaran anggota gelombang pertama resmi dibuka. Pantau kanal resmi untuk syarat dan tata cara pendaftaran yang lengkap.',
  },
];

export const timeline = [
  { year: '2023', title: 'Awal perjalanan', desc: 'Langkah pertama dimulai dan dukungan pertama berdatangan.' },
  { year: '2024', title: 'Komunitas tumbuh', desc: 'Fanbase terbentuk dan kegiatan pertama berhasil digelar.' },
  { year: '2025', title: 'Semakin Tumbuh', desc: 'Fanbase kami semakin tumbuh seiring berjalannya waktu' },
  { year: '2026', title: 'Terbang lebih tinggi', desc: 'Website resmi, keanggotaan resmi, dan program yang kian lengkap.' },
];

// Target link: 'nama-route' (halaman, ada di ROUTE_PATH) atau id section di Home.
export const footerCols = [
  { title: 'About', links: [['About Kimmy', 'about-kimmy'], ['Tentang VYRÉZTA', 'info'], ['Komunitas', 'jelajah']] },
  { title: 'Info', links: [['Jadwal', 'jadwal'], ['Streaming', 'streaming'], ['Pengumuman', 'info'], ['Gallery', 'gallery'], ['Merchandise', 'merch-feedme']] },
  { title: 'Project', links: [['Game', 'jelajah'], ['Fanart', 'jelajah'], ['Dengar-VYR', 'jelajah']] },
  { title: 'Bantuan', links: [['Gabung VYRÉZTA Family', 'gabung'], ['Video', 'video'], ['Kas & member', 'jelajah']] },
];

/* ---------------------------------------------------------------
   PITA TEKS BERJALAN (marquee)
   Setiap pita punya slot sendiri dan teksnya HARUS sesuai isi section
   di sekitarnya. `a` = pita merah, `b` = pita krem.
   Aturan: maksimal 5 item, item ke-3 tampil sebagai pil (jadikan
   kata kunci), item terakhir selalu 'VYRÉZTA', dan jangan memakai
   teks yang sama di dua slot dalam satu halaman.
   Jalankan  npm run check:marquee  setelah mengubah teks di sini.
---------------------------------------------------------------- */
export const marquees = {
  // di antara Hero dan section "Informasi Terkini" (pita tunggal)
  hero: ['Fanbase Victoria Kimberly', 'Est. 2023', 'Pengumuman resmi', 'Info open member', 'VYRÉZTA'],
  // di antara "Informasi Terkini" dan "Eksplorasi seluruh sudut"
  explore: {
    a: ['Jelajahi VYRÉZTA', 'Milestone Kimmy', 'Galeri foto', 'Merchandise resmi', 'VYRÉZTA'],
    b: ['Project untuk Kimmy', 'Daftar member', 'Gabung VYRÉZTA', 'VYRÉZTA'],
  },
  // di antara "Kalender Kegiatan" dan "Featured Videos"
  video: {
    a: ['Kalender kegiatan', 'Jadwal theater Kimmy', 'Featured videos', 'Vlog & show practice', 'VYRÉZTA'],
    b: ['Tonton di YouTube', 'Vlog Kimmy', 'Momen terbaik', 'VYRÉZTA'],
  },
};