// ============================================================
//  #P1nn4clePursuit – semua teks halaman ada di file ini.
//  Ganti teks, cover, dan video di sini tanpa menyentuh komponen.
// ============================================================

export const hero = {
  eyebrow: 'VYRÉZTA Projects',
  label: 'Project 01',
  hashtag: '#P1nn4clePursuit',
  title: 'Pinnacle Pursuit',
  sub: 'Perjalanan tanpa henti menuju puncak',
  desc: 'Perayaan istimewa untuk hari ulang tahun Victoria Kimberly.',
  chips: ['Perjalanan', 'Proses', 'Bersama'],
  // Taruh cover di public/images/pinnacle/cover.jpg lalu tulis: '/images/pinnacle/cover.jpg'
  // Kosongkan untuk memakai ilustrasi bawaan.
  cover: '/project/pinnacle/fotos/cover.webp',
  coverAlt: 'Cover project Pinnacle Pursuit',
};

export const nav = [
  ['arti', 'Arti'],
  ['filosofi', 'Filosofi'],
  ['bersama', 'Berjalan Bersama'],
  ['jejak', 'Jejak'],
];

export const meaning = {
  eyebrow: 'Makna project',
  title: 'Arti',
  accent: 'Pinnacle Pursuit',
  lead: 'Pinnacle Pursuit berarti',
  leadStrong: 'perjalanan tanpa henti menuju puncak.',
  body: 'Bukan sekadar tujuan akhir, melainkan rangkaian proses, tekad, dan pertumbuhan yang dilalui untuk mencapai versi terbaik dari diri sendiri.',
  pillars: [
    { icon: 'flag', title: 'Proses', text: 'Setiap tahap punya nilainya sendiri.' },
    { icon: 'flame', title: 'Tekad', text: 'Terus melangkah, sepelan apa pun.' },
    { icon: 'star', title: 'Pertumbuhan', text: 'Menjadi versi terbaik dari diri sendiri.' },
  ],
};

export const philosophy = {
  eyebrow: 'Filosofi',
  title: 'Filosofi',
  accent: 'Perjalanan',
  quote: 'Dalam perjalanan ini, proses adalah nilai utama.',
  steps: [
    {
      title: 'Persimpangan',
      lead: 'Puncak tidak pernah berdiri di depan satu jalan lurus.',
      text: 'Di balik taman yang terlihat indah, masih ada banyak persimpangan yang harus dilewati. Setiap jalan membawa tantangan, pembelajaran, dan penguatan tekad.',
    },
    {
      title: 'Keberanian',
      lead: 'Bukan tentang seberapa cepat sampai.',
      text: 'Pinnacle Pursuit memaknai bahwa pencapaian sejati bukan tentang seberapa cepat sampai, tetapi tentang keberanian untuk terus melangkah. Tentang memilih tetap berjalan meski jalannya menanjak, sunyi, dan melelahkan.',
    },
    {
      title: 'Pertumbuhan',
      lead: 'Puncak bukan akhir.',
      text: 'Setiap langkah membentuk karakter, setiap rintangan mengasah keteguhan. Puncak bukan akhir, melainkan simbol dari pertumbuhan yang terus berlangsung.',
    },
  ],
};

export const together = {
  eyebrow: 'Ajakan',
  title: 'Berjalan',
  accent: 'Bersama',
  lead: 'Pinnacle Pursuit juga merupakan',
  leadStrong: 'ajakan untuk berjalan bersama.',
  body: 'Mendukung, menyaksikan, dan berproses dalam satu perjalanan panjang menuju puncak yang sama dengan keyakinan bahwa setiap langkah memiliki makna.',
  verbs: [
    { icon: 'heart', label: 'Mendukung' },
    { icon: 'camera', label: 'Menyaksikan' },
    { icon: 'users', label: 'Berproses' },
  ],
  closing: ['Selama masih ada langkah yang bisa diambil,', 'perjalanan ini akan selalu berjalan.'],
};

export const traces = {
  eyebrow: 'Dokumentasi',
  title: 'Jejak dalam',
  accent: 'Perjalanan',
  desc: 'Di sepanjang perjalanan menuju puncak, ada momen-momen yang menguatkan langkah. Beberapa di antaranya kami abadikan sebagai pengingat bahwa perjalanan ini nyata.',
  note: 'Dokumentasi ini bukan tentang seberapa besar acaranya, melainkan tentang langkah yang pernah diambil bersama.',
  videoLabel: 'Video Dokumentasi',
  // Isi salah satu agar video bisa diputar:
  youtubeId: '', // bagian setelah "v=" pada link YouTube
  src: '/project/pinnacle/videos/dokumentasi.mp4', //       atau file di /public, contoh: '/images/pinnacle/dokumentasi.mp4'
};

export const outro = {
  line: 'Menuju puncak,',
  accent: 'bersama.',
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
    a: ['Pinnacle Pursuit', 'Proses', 'Tekad', 'Pertumbuhan', 'VYRÉZTA'],
    b: ['Filosofi perjalanan', 'Persimpangan', 'Keberanian', 'VYRÉZTA'],
  },
  second: {
    a: ['Berjalan bersama', 'Mendukung', 'Menyaksikan', 'Berproses', 'VYRÉZTA'],
    b: ['Jejak dalam perjalanan', 'Dokumentasi project', 'Menuju puncak', 'VYRÉZTA'],
  },
};
