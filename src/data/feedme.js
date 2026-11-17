// ============================================================
//  Merchandise · Feed Me – semua teks, foto, dan video halaman ada di file ini.
//  Teks diambil dari desain Figma (feedme.pdf). Ganti di sini tanpa menyentuh komponen.
//
//  Penanda teks tebal / berwarna pada paragraf:
//    **teks**  = tebal      __teks__ = berwarna aksen
// ============================================================

export const hero = {
  title: '“Feed Me”',
  edition: 'Edition — 1st Grovy Merchandise',
  desc:
    'Feed Me adalah merchandise pertama Grovy yang membawa semangat kebersamaan dan kelucuan. Terinspirasi dari momen-momen menggemaskan yang penuh energi positif, koleksi ini adalah awal dari perjalanan panjang Kimmy dan Grovy bersama.',
};

export const nav = [
  ['makna', 'Makna'],
  ['koleksi', 'Koleksi'],
  ['info', 'Informasi'],
  ['galeri', 'Galeri'],
  ['video', 'Video'],
];


export const meaning = {
  title: 'Makna di Balik Feed Me',
  paragraphs: [
    'Feed Me adalah representasi dari energi yang saling memberi dan menerima. Seperti hamster lucu yang selalu lapar akan kasih sayang dan perhatian, Grovy juga “lapar” akan dukungan, kebersamaan, dan momen-momen bahagia bersama Kimmy.',
    'Merchandise ini mengingatkan kita bahwa hubungan yang indah adalah tentang saling memberi energi. Kimmy memberi kami lagu, tawa, dan inspirasi. dan kami, sebagai Grovy, memberi dukungan, cinta, dan kehadiran yang nyata.',
  ],
  closing: 'Feed Me adalah simbol kebersamaan yang menggemaskan, penuh kehangatan, dan selalu membuat kita tersenyum.',
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};

// Gambar produk diambil dari desain Figma. File ada di public/images/feedme/
export const collection = {
  title: 'Merchandise Preview',
  desc: 'Koleksi Feed Me Edition merchandise pertama yang membawa semangat kebersamaan Grovy. Setiap item dirancang dengan penuh cinta dan kelucuan khas hamster kesayangan kita.',
  items: [
    { name: 'Tote Bag Feed Me', category: 'Accessories', src: '/images/feedme/tote.jpg' },
    { name: 'T-Shirt Feed Me', category: 'Apparel', src: '/images/feedme/tshirt.jpg' },
    { name: 'Lanyard Feed Me', category: 'Accessories', src: '/images/feedme/lanyard.jpg' },
    { name: 'Keychain Feed Me', category: 'Accessories', src: '/images/feedme/keychain.jpg' },
  ],
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};

export const info = {
  title: 'Informasi Penting',
  bullets: [
    'Merchandise Feed Me Edition adalah **koleksi pertama Grovy** yang telah diluncurkan dengan periode pre-order terbatas.',
    'Halaman ini berfungsi sebagai __dokumentasi dan kenangan__ dari merchandise pertama yang penuh makna ini.',
    'Untuk informasi merchandise terbaru dan periode pre-order selanjutnya, selalu ikuti __media sosial resmi Grovy__.',
  ],
  highlight: 'Feed Me Edition adalah awal dari perjalanan merchandise Grovy yang akan terus berlanjut!',
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};

// Foto galeri dari desain Figma. Ganti / tambah / hapus item sesuka Anda.
const g = (n, alt) => ({ src: `/images/feedme/gallery-${n}.jpg`, alt });
export const gallery = {
  title: 'Feed Me Gallery',
  desc: 'Dokumentasi visual dari Feed Me Edition foto produk, mockup desain, dan momen kebahagiaan Grovy dengan merchandise pertama kami.',
  photos: [
    g(1, 'Dokumentasi Feed Me: T-Shirt Feed Me tampak belakang'),
    g(2, 'Dokumentasi Feed Me: sesi foto dengan T-Shirt Feed Me di depan dinding merah'),
    g(3, 'Dokumentasi Feed Me: sesi foto bersama kandang hamster'),
    g(4, 'Dokumentasi Feed Me: potret dalam cahaya redup'),
    g(5, 'Dokumentasi Feed Me: potret dengan T-Shirt Feed Me'),
    g(6, 'Dokumentasi Feed Me: foto bersama Grovy dengan merchandise'),
    g(7, 'Dokumentasi Feed Me: foto bersama Grovy, pose berbeda'),
    g(8, 'Dokumentasi Feed Me: foto bersama Grovy, pose ketiga'),
  ],
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};

export const video = {
  title: 'Feed Me Videos',
  desc: 'Dokumentasi video Feed Me Edition behind the scenes dan momen spesial bersama merchandise Grovy.',
  videoLabel: 'Feed Me – Behind The Scenes',
  caption: 'Grovy Merchandise Production',
  // Isi salah satu agar video bisa diputar:
  youtubeId: '', // bagian setelah "v=" pada link YouTube
  src: '/images/feedme/videos/dokumentasi.mp4', //       atau file di /public, contoh: '/images/feedme/video.mp4'
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};

export const outro = {
  title: 'Perjalanan yang Terus Berlanjut',
  body:
    'Feed Me Edition adalah awal dari perjalanan merchandise Grovy. Meski periode pre-order telah berlalu, kenangan dan makna di balik koleksi pertama ini akan selalu hidup bersama kita dalam setiap tawa, setiap dukungan, dan setiap momen kebersamaan.',
  closing: 'Terima kasih telah menjadi bagian dari awal perjalanan ini. Mari terus tumbuh bersama!',
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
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
    a: ['Feed Me Edition', 'Merchandise pertama', 'Kebersamaan', 'Penuh kelucuan', 'VYRÉZTA'],
    b: [`Koleksi ${collection.items.length} item`, 'Tote Bag & T-Shirt', 'Lanyard & Keychain', 'VYRÉZTA'],
  },
  second: {
    a: ['Feed Me Gallery', 'Foto produk', 'Mockup desain', 'Momen bersama merch', 'VYRÉZTA'],
    b: ['Video dokumentasi', 'Behind the scenes', 'Momen spesial', 'VYRÉZTA'],
  },
};
