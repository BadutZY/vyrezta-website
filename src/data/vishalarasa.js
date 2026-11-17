// ============================================================
//  #Vishalarasa – semua teks halaman ada di file ini.
//  Ganti teks, cover, foto, dan video di sini tanpa menyentuh komponen.
// ============================================================

export const hero = {
  eyebrow: 'VYRÉZTA Projects',
  label: 'Project 03',
  hashtag: '#Vishalarasa',
  title: 'Vishalarasa',
  sub: 'Rasa yang luas dan mendalam',
  desc: 'Merayakan milestone penting dalam perjalanan bersama.',
  chips: ['Rasa', 'Waktu', 'Makna'],
  // Taruh cover di public/images/vishalarasa/cover.jpg lalu tulis: '/images/vishalarasa/cover.jpg'
  // Kosongkan untuk memakai ilustrasi bawaan.
  cover: '/project/vishalarasa/fotos/cover.webp',
  coverAlt: 'Cover project Vishalarasa',
};

export const nav = [
  ['arti', 'Arti'],
  ['filosofi', 'Filosofi'],
  ['momen', 'Momen Pertama'],
  ['video', 'Video'],
];

export const meaning = {
  eyebrow: 'Makna project',
  title: 'Arti',
  accent: 'Vishalarasa',
  intro: 'Vishalarasa berasal dari gabungan dua kata:',
  words: [
    { script: 'विशाल', word: 'Vishala', meaning: 'luas, besar, tak terbatas' },
    { script: 'रस', word: 'Rasa', meaning: 'rasa, esensi, perasaan' },
  ],
  lead: 'Secara makna, Vishalarasa berarti',
  leadStrong: 'rasa yang luas dan mendalam,',
  body: 'pengalaman emosional yang berkembang seiring waktu dan melampaui kata-kata.',
};

export const philosophy = {
  eyebrow: 'Filosofi',
  title: 'Filosofi',
  accent: 'Vishalarasa',
  quote: 'Bukan tentang satu momen besar, melainkan rangkaian momen kecil yang membentuk makna.',
  steps: [
    {
      title: 'Jejak',
      lead: 'Waktu terus berjalan, meninggalkan jejak.',
      text: 'Jejak yang tidak selalu terlihat, namun selalu terasa. Dalam setiap perjalanan, manusia tidak hanya bergerak secara fisik, tetapi juga tumbuh secara emosional.',
    },
    {
      title: 'Rasa',
      lead: 'Hidup adalah kumpulan rasa yang saling terhubung.',
      text: 'Vishalarasa memaknai bahwa hidup adalah kumpulan rasa yang saling terhubung. Kebahagiaan, kehangatan, keraguan, dan harapan menyatu menjadi satu kesadaran yang luas. Rasa tersebut tidak memiliki batas, karena terus berkembang melalui pengalaman dan hubungan yang dijalani.',
    },
    {
      title: 'Kedalaman',
      lead: 'Jejak-jejak inilah yang membentuk kedalaman.',
      text: 'Jejak-jejak inilah yang perlahan menciptakan kedalaman emosi dan pemahaman akan perjalanan hidup itu sendiri.',
    },
  ],
};

export const moments = {
  eyebrow: 'Dokumentasi',
  title: 'Momen',
  accent: 'Pertama',
  desc: 'Setiap momen pertama adalah awal dari cerita baru. Di sini kami abadikan langkah-langkah awal yang penuh keberanian.',
  note: 'Setiap foto adalah pengingat bahwa hal baru selalu dimulai dengan keberanian untuk mencoba.',
  // Taruh foto di public/images/vishalarasa/ lalu isi src, contoh: '/images/vishalarasa/momen-1.jpg'. Kosong = ilustrasi bawaan.
  photos: [
    { src: '/project/vishalarasa/fotos/kimmy1.webp', caption: 'Momen pertama 01' },
    { src: '/project/vishalarasa/fotos/kimmy2.webp', caption: 'Momen pertama 02' },
    { src: '/project/vishalarasa/fotos/kimmy3.webp', caption: 'Momen pertama 03' },
    { src: '/project/vishalarasa/fotos/fanbase1.webp', caption: 'Momen pertama 04' },
    { src: '/project/vishalarasa/fotos/fanbase2.webp', caption: 'Momen pertama 05' },
    { src: '/project/vishalarasa/fotos/fanbase3.webp', caption: 'Momen pertama 06' },
  ],
};

export const video = {
  eyebrow: 'Dokumentasi',
  title: 'Video',
  accent: 'Dokumentasi',
  desc: '',
  note: '',
  videoLabel: 'Video Dokumentasi',
  // Isi salah satu agar video bisa diputar:
  youtubeId: '', // bagian setelah "v=" pada link YouTube
  src: '/project/vishalarasa/videos/dokumentasi.mp4', //       atau file di /public, contoh: '/images/vishalarasa/dokumentasi.mp4'
};

export const outro = {
  line: 'Setiap rasa memiliki',
  accent: 'keluasan yang tak terbatas.',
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
    a: ['Vishalarasa', 'Vishala: luas', 'Rasa: perasaan', 'Melampaui kata', 'VYRÉZTA'],
    b: ['Filosofi Vishalarasa', 'Jejak yang terasa', 'Rasa tanpa batas', 'Kedalaman emosi', 'VYRÉZTA'],
  },
  second: {
    a: ['Momen pertama', 'Dokumentasi foto', 'Video dokumentasi', 'VYRÉZTA'],
    b: ['Merayakan milestone', 'Perjalanan bersama', 'Keluasan tanpa batas', 'VYRÉZTA'],
  },
};
