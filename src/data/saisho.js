// ============================================================
//  #SaishoNoRamune – semua teks halaman ada di file ini.
//  Ganti teks, cover, dan foto di sini tanpa menyentuh komponen.
// ============================================================

export const hero = {
  eyebrow: 'VYRÉZTA Projects',
  label: 'Project 02',
  hashtag: '#SaishoNoRamune',
  title: 'Saisho No Ramune',
  sub: 'Ramune pertama dalam hidupmu',
  desc: 'Dukungan berkelanjutan dalam setiap penampilan dan event.',
  chips: ['Pengalaman pertama', 'Keberanian', 'Kenangan'],
  // Taruh cover di public/images/saisho/cover.jpg lalu tulis: '/images/saisho/cover.jpg'
  // Kosongkan untuk memakai ilustrasi bawaan.
  cover: '/project/saisho/fotos/cover.webp',
  coverAlt: 'Cover project Saisho No Ramune',
};

export const nav = [
  ['arti', 'Arti'],
  ['filosofi', 'Filosofi'],
  ['momen', 'Momen Pertama'],
];

export const meaning = {
  eyebrow: 'Makna project',
  title: 'Arti',
  accent: 'Saisho No Ramune',
  lead: 'Saisho No Ramune berarti',
  leadStrong: 'Ramune pertama.',
  body: 'Sebuah simbol dari pengalaman pertama dalam hidup, canggung, sulit, tapi berkesan.',
  pillars: [
    { icon: 'smile', title: 'Canggung', text: 'Setiap awal terasa asing.' },
    { icon: 'flame', title: 'Sulit', text: 'Butuh usaha untuk memulainya.' },
    { icon: 'heart', title: 'Berkesan', text: 'Yang tersisa adalah kenangan.' },
  ],
};

export const philosophy = {
  eyebrow: 'Filosofi',
  title: 'Filosofi',
  accent: 'Ramune',
  quote: 'Pengalaman pertama tidak harus sempurna.',
  steps: [
    {
      title: 'Kelereng',
      lead: 'Membuka botol Ramune memang tidak mudah.',
      text: 'Butuh usaha, kesabaran, dan keberanian untuk menekan kelereng pertama itu. Namun justru di situlah letak keseruannya.',
    },
    {
      title: 'Pengalaman',
      lead: 'Pengalaman pertama dalam hidup selalu terasa seperti itu.',
      text: 'Tidak selalu mulus, sering kali membingungkan, bahkan terasa sulit. Tetapi setelah melewatinya, yang tersisa bukan kesulitannya, melainkan kenangan dan rasa bangga karena telah mencoba.',
    },
    {
      title: 'Keberanian',
      lead: 'Melambangkan keberanian untuk merasakan hal baru.',
      text: 'Bahwa setiap awal mungkin terasa asing, namun dari situlah seseorang belajar, tumbuh, dan menemukan kesenangan dalam prosesnya.',
    },
    {
      title: 'Dimulai',
      lead: 'Cukup dijalani, dirasakan, dan dikenang.',
      text: 'Karena dari situlah perjalanan dimulai.',
    },
  ],
};

export const moments = {
  eyebrow: 'Dokumentasi',
  title: 'Momen',
  accent: 'Pertama',
  desc: 'Setiap momen pertama adalah awal dari cerita baru. Di sini kami abadikan langkah-langkah awal yang penuh keberanian.',
  note: 'Setiap foto adalah pengingat bahwa hal baru selalu dimulai dengan keberanian untuk mencoba.',
  // Taruh foto di public/images/saisho/ lalu isi src, contoh: '/images/saisho/momen-1.jpg'. Kosong = ilustrasi bawaan.
  photos: [
    { src: '/project/saisho/fotos/kimmy1.webp', caption: 'Momen pertama 01' },
    { src: '/project/saisho/fotos/kimmy2.webp', caption: 'Momen pertama 02' },
    { src: '/project/saisho/fotos/kimmy3.webp', caption: 'Momen pertama 03' },
  ],
};

export const outro = {
  line: 'Setiap awal dimulai dengan',
  accent: 'keberanian untuk mencoba.',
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
    a: ['Saisho No Ramune', 'Canggung', 'Sulit', 'Berkesan', 'VYRÉZTA'],
    b: ['Filosofi Ramune', 'Kelereng pertama', 'Pengalaman pertama', 'VYRÉZTA'],
  },
  second: {
    a: ['Momen pertama', 'Dokumentasi project', 'Langkah awal', 'VYRÉZTA'],
    b: ['Dukungan di setiap event', 'Perjalanan dimulai', 'Berani mencoba', 'VYRÉZTA'],
  },
};
