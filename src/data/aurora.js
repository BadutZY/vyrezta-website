// ============================================================
//  #Aurora100kmAway – semua teks halaman ada di file ini.
//  Ganti teks, cover, foto, dan video di sini tanpa menyentuh komponen.
// ============================================================

export const hero = {
  eyebrow: 'VYRÉZTA Projects',
  label: 'Project 04',
  hashtag: '#Aurora100kmAway',
  lines: ['Aurora', 'a Hundred', 'Kilometer Away'],
  sub: 'Perjalanan Kimmy menuju cahaya yang ditunggu',
  desc: "Kimmy's 100 Show Special Project.",
  chips: ['100 show', '100 kilometer', 'Aurora'],
  // Taruh cover di public/images/aurora/cover.jpg lalu tulis: '/images/aurora/cover.jpg'
  // Kosongkan untuk memakai ilustrasi bawaan.
  cover: '/project/aurora/fotos/cover.jpg',
  coverAlt: 'Cover project Aurora a Hundred Kilometer Away',
};

export const nav = [
  ['cerita', 'Cerita'],
  ['perjalanan', 'Perjalanan'],
  ['dokumentasi', 'Dokumentasi'],
  ['video', 'Video'],
];

export const story = {
  eyebrow: 'Tentang project',
  title: 'Cerita',
  accent: 'Aurora',
  paragraphs: [
    'Menceritakan perjalanan Kimmy yang ingin sekali melihat Aurora. Dalam perjalanan, Kimmy tidak hanya menempuh jarak yang sangat jauh, namun juga menemukan banyak hal yang belum pernah ia lihat sebelumnya.',
  ],
  whyQ: 'Mengapa Aurora?',
  why: 'Untuk melihat Aurora, kita bukan hanya datang lalu menyaksikannya layaknya pertunjukan keindahan alam. Melainkan, kita harus menempuh jarak yang sangat jauh, dengan persiapan yang matang dan perjalanan yang kompleks.',
  after: [
    'Perjalanan yang rumit ini menggambarkan dengan sempurna perjalanan Kimmy menuju 100 show yang menguras waktu dan tenaga yang sangat banyak. Namun Kimmy berhasil melewati semuanya itu dan mencapai show ke-100 nya sebagai hadiah kerja kerasnya.',
  ],
  guide: {
    lead: 'Tour guide menggambarkan fans yang ikut serta mengikuti perjalanan.',
    text: 'Konsep perjalanan menuju Aurora diringkas menjadi satuan jarak Kilometer (km).',
  },
  formula: ['Kimmy menuju 100 show', 'menuju Kilometer 100'],
};

export const journey = {
  eyebrow: 'Peta perjalanan',
  title: 'Perjalanan',
  accent: '100 Kilometer',
  desc: 'Setiap kilometer mewakili perjalanan Kimmy menuju 100 show.',
  stops: [
    { km: 1, title: 'Pertemuan Pertama', text: 'Kimmy bertemu tour guide yang mengarahkan perjalanannya.', show: 'Shonichi show dan Aitakatta' },
    { km: 9, title: 'Pajama Drive', text: 'Melanjutkan perjalanan dengan mobil van dan piyama yang menggantung di spion.', show: 'Shonichi Pajama Drive' },
    { km: 43, title: 'Ramune', text: 'Kehausan dan menemukan kulkas berisi ramune.', show: 'Shonichi Ramune no Nomikata' },
    { km: 50, title: 'Setengah Perjalanan', text: 'Mencapai setengah perjalanan.', show: '50 show dan perayaan ulang tahun' },
    { km: 60, title: 'Genggaman Erat', text: 'Kelelahan, tour guide menyemangati dan menggenggam erat tangan Kimmy.', show: 'Shonichi Te wo Tsunaginagara' },
    { km: 71, title: 'Perjalanan Sendiri', text: 'Tour guide tidak bisa melanjutkan, Kimmy harus melanjutkan seorang diri.', show: 'Global Center Pajama Drive' },
    { km: 88, title: 'Kira Kira Girls', text: 'Ingin menyerah, namun kilauan dan binar-binar membangkitkan semangatnya.', show: 'Shonichi Kira Kira Girls' },
    { km: 100, title: 'Aurora', text: 'Mencapai tujuan dan melihat Aurora.', show: '100 show' },
  ],
};

export const gallery = {
  eyebrow: 'Dokumentasi',
  title: 'Dokumentasi',
  accent: '',
  desc: 'Momen-momen perjalanan menuju Aurora.',
  // Taruh foto di public/images/aurora/ lalu isi src, contoh: '/images/aurora/foto-1.jpg'. Kosong = ilustrasi bawaan.
  photos: [
    { src: '/project/aurora/fotos/kimmy1.jpeg', caption: 'Dokumentasi 01' },
    { src: '/project/aurora/fotos/kimmy2.jpeg', caption: 'Dokumentasi 02' },
    { src: '/project/aurora/fotos/kimmy3.jpeg', caption: 'Dokumentasi 03' },
    { src: '/project/aurora/fotos/kimmy4.jpeg', caption: 'Dokumentasi 04' },
    { src: '/project/aurora/fotos/fanbase1.jpeg', caption: 'Dokumentasi 05' },
    { src: '/project/aurora/fotos/fanbase2.jpeg', caption: 'Dokumentasi 06' },
    { src: '/project/aurora/fotos/fanbase3.jpeg', caption: 'Dokumentasi 07' },
    { src: '/project/aurora/fotos/project1.jpeg', caption: 'Dokumentasi 08' },
    { src: '/project/aurora/fotos/project2.jpeg', caption: 'Dokumentasi 09' },
    { src: '/project/aurora/fotos/project3.jpeg', caption: 'Dokumentasi 10' },
    { src: '/project/aurora/fotos/project4.jpeg', caption: 'Dokumentasi 11' },
  ],
};

export const videos = {
  eyebrow: 'Video',
  title: 'Video',
  accent: 'Dokumentasi',
  desc: 'Perjalanan menuju Aurora dalam video.',
  // Isi youtubeId (bagian setelah "v=" pada link YouTube) atau src (file di /public) agar video bisa diputar.
  items: [
    { videoLabel: 'Video Trailer', caption: 'Trailer Project', youtubeId: '', src: '/project/aurora/videos/trailer.mp4' },
    { videoLabel: 'Video Project Offline', caption: 'Dokumentasi Offline Event', youtubeId: '', src: '/project/aurora/videos/dokumentasi.mp4' },
  ],
};

export const outro = {
  line: 'Setiap kilometer adalah',
  accent: 'langkah menuju cahaya yang ditunggu.',
  tag: '#Aurora100kmAway',
};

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
  first: {
    a: ['Aurora', '100 show', '100 kilometer', 'Kimmy menuju cahaya', 'VYRÉZTA'],
    b: ['Peta perjalanan', 'Bersama tour guide', 'Dari KM 1 ke KM 100', 'VYRÉZTA'],
  },
  second: {
    a: ['Dokumentasi perjalanan', 'Foto & video', 'Menuju Aurora', 'VYRÉZTA'],
    b: ['Kilometer 100', 'Show ke-100', 'Aurora tercapai', 'VYRÉZTA'],
  },
};
