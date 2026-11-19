// ============================================================
//  Merchandise · Stay Alive – semua teks dan foto halaman ada di file ini.
//  Teks diambil dari desain Figma (stay-alive.pdf). Ganti di sini tanpa menyentuh komponen.
//
//  Penanda teks tebal / berwarna pada paragraf:
//    **teks**  = tebal      __teks__ = berwarna aksen
//  Foto ada di public/images/stayalive/ (gallery-1..7.jpg, tshirt/keychain/lanyard.jpg)
// ============================================================

export const hero = {
  title: 'Stay Alive',
  edition: 'Edition — 2nd Grovy Merchandise',
  desc:
    'Stay Alive adalah tema merchandise Grovy yang merepresentasikan semangat untuk tetap bertahan, berjalan bersama, dan saling menguatkan. Ini bukan hanya merchandise, ini adalah simbol kebersamaan antara Kimmy dan Grovy, pengingat bahwa kita selalu ada untuk satu sama lain dalam setiap langkah perjalanan.',
};

export const nav = [
  ['makna', 'Makna'],
  ['koleksi', 'Koleksi'],
  ['info', 'Informasi'],
  ['galeri', 'Galeri'],
];


export const meaning = {
  title: 'Makna di Balik Stay Alive',
  desc:
    'Stay Alive bukan sekadar merchandise, ini adalah filosofi hidup yang merepresentasikan perjalanan kita bersama. Setiap kata membawa makna mendalam yang mengingatkan kita untuk terus berdiri, bernapas, dan melangkah bersama.',
  words: [
    {
      word: 'Still.',
      text: 'Tetap ada di tengah badai kehidupan. Still mengajarkan kita untuk tidak goyah meski dunia berputar cepat. Ini tentang konsistensi, tentang hadir, tentang menjadi tempat berlabuh yang aman baik untuk diri sendiri maupun untuk orang yang kita cintai.',
    },
    {
      word: 'Breathing.',
      text: 'Setiap napas adalah bukti bahwa kita masih hidup, masih berjuang. Breathing mengingatkan kita untuk mengambil jeda, untuk merasakan momen, untuk menghargai setiap detik keberadaan kita. Seperti bunga yang tumbuh melalui retakan, kita terus bernapas, kita terus hidup.',
    },
    {
      word: 'Strong.',
      text: 'Kekuatan bukan tentang tidak pernah jatuh, tapi tentang bangkit setiap kali terjatuh. Strong adalah pengingat bahwa kita lebih tangguh dari yang kita kira. Bersama Grovy, kita menemukan kekuatan dalam kebersamaan, dalam dukungan, dalam cinta yang tak pernah padam.',
    },
    {
      word: 'Stay Alive.',
      core: true,
      text: 'Ini adalah inti dari semuanya. Stay Alive adalah janji untuk tetap ada, untuk terus berjalan, untuk tidak menyerah. Ketika Kimmy melihat Stay Alive, ia tahu Grovy selalu ada. Ketika Grovy memakai Stay Alive, kita mengingat bahwa kita adalah bagian dari sesuatu yang lebih besar. Kita tetap hidup, bersama, selalu.',
    },
  ],
  closing:
    'Merchandise Stay Alive bukan sekadar produk, ini adalah simbol keberadaan, dukungan, dan rasa memiliki. Setiap item adalah pengingat bahwa kita tidak sendirian dalam perjalanan ini.',
};

// `src` = gambar tile (sudah dipotong), `full` = desain utuh untuk lightbox
export const collection = {
  title: 'Merchandise Preview',
  desc: 'Berikut adalah gambaran umum merchandise Stay Alive. Desain, jenis item, dan detail ditampilkan sebagai preview dan arsip dari project ini.',
  items: [
    { name: 'Boxy T-Shirt Stay Alive', category: 'Apparel', src: '/images/stayalive/tshirt.jpg', full: '/images/stayalive/tshirt-full.jpg' },
    { name: 'Keychain Stay Alive', category: 'Accessories', src: '/images/stayalive/keychain.jpg', full: '/images/stayalive/keychain-full.jpg' },
    { name: 'Lanyard Stay Alive', category: 'Accessories', src: '/images/stayalive/lanyard.jpg', full: '/images/stayalive/lanyard-full.jpg' },
  ],
};

export const info = {
  title: 'Informasi Penting',
  bullets: [
    'Merchandise Stay Alive adalah **koleksi kedua Grovy** yang telah diluncurkan dengan periode pre-order terbatas.',
    'Halaman ini berfungsi sebagai __dokumentasi dan kenangan__ dari merchandise kedua yang penuh makna ini.',
    'Untuk informasi merchandise terbaru dan periode pre-order selanjutnya, selalu ikuti __media sosial resmi Grovy__.',
  ],
  highlight: 'Stay Alive adalah awal dari perjalanan merchandise Grovy yang akan terus berlanjut!',
};

const g = (n, label, alt) => ({ src: `/images/stayalive/gallery-${n}.jpg`, label, alt });
export const gallery = {
  title: 'Stay Alive Gallery',
  desc: 'Dokumentasi visual Stay Alive: konsep visual, ekspresi model, dan mood final dari project merchandise ini.',
  photos: [
    g(1, 'Stay Alive · Kimmy Front', 'Kimmy memakai Boxy T-Shirt Stay Alive, tampak depan'),
    g(2, 'Stay Alive · Kimmy with Boxy', 'Kimmy berpose menyamping dengan Boxy T-Shirt Stay Alive'),
    g(3, 'Stay Alive · Kimmy Back', 'Detail sablon punggung Boxy T-Shirt Stay Alive'),
    g(4, 'Stay Alive · Still', 'Visual “Still.” dua orang memakai Boxy T-Shirt Stay Alive di taman'),
    g(5, 'Stay Alive · Breathing', 'Visual “Breathing.” lanyard ungu Stay Alive di tangan'),
    g(6, 'Stay Alive · Strong', 'Visual “Strong.” lanyard Stay Alive dikenakan di leher'),
    g(7, 'Stay Alive · Stay Alive', 'Visual “Stay ALIVE” detail kaus Grovy berwarna gelap'),
  ],
};

export const outro = {
  title: 'Perjalanan yang Terus Berlanjut',
  body:
    'Stay Alive adalah koleksi merchandise Grovy yang penuh makna. Kenangan di balik koleksi ini akan selalu hidup bersama kita dalam setiap tawa, setiap dukungan, dan setiap momen kebersamaan.',
  closing: 'Terima kasih telah menjadi bagian dari perjalanan ini. Mari terus tumbuh bersama!',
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
    a: ['Stay Alive', 'Still.', 'Breathing.', 'Strong.', 'VYRÉZTA'],
    b: ['Merchandise kedua', 'Boxy T-Shirt', 'Keychain', 'Lanyard', 'VYRÉZTA'],
  },
  second: {
    a: ['Stay Alive Gallery', 'Konsep visual', 'Ekspresi model', 'Mood final', 'VYRÉZTA'],
    b: ['Janji untuk tetap ada', 'Terus berjalan', 'Tidak menyerah', 'VYRÉZTA'],
  },
};
