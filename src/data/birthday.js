// ============================================================
//  Merchandise · Kimmy Birthday T-Shirt – semua teks, harga, dan foto halaman ada di file ini.
//  Teks diambil dari desain Figma (bdts.pdf). Ganti di sini tanpa menyentuh komponen.
//  Foto ada di public/images/birthday/ (hero-1..3, gallery-1..8, size-chart.jpg)
// ============================================================

export const order = {
  // true  = periode pre-order masih dibuka (tombol order aktif)
  // false = pre-order sudah berakhir (label & tombol menyesuaikan otomatis)
  open: true,
  deadline: 'Pre-Order s/d 24 Februari 2026',
  closedLabel: 'Pre-Order telah berakhir · 24 Februari 2026',
  // Isi dengan link produk Tokopedia, contoh: 'https://www.tokopedia.com/...'
  url: 'https://www.tokopedia.com/jkt48-official-store/pre-order-jkt48-birthday-t-shirt-victoria-kimberly-2026-1734375694775714935',
};

export const hero = {
  eyebrow: 'JKT48 Official Birthday Merchandise',
  title: ['Kimmy', 'Birthday', 'T-Shirt'], // 2 kata terakhir tampil emas
  sub: 'Birthday T-Shirt 2026 • Kimmy Birthday Edition',
  // foto utama (kartu di hero), klik untuk memperbesar
  photos: [
    { src: '/images/birthday/hero-1.jpg', alt: 'Kimmy Birthday T-Shirt, pose menyamping dengan desain punggung Steadfast' },
    { src: '/images/birthday/hero-2.jpg', alt: 'Kimmy Birthday T-Shirt, pose depan dengan permen di tangan' },
    { src: '/images/birthday/hero-3.jpg', alt: 'Kimmy Birthday T-Shirt, pose tangan ke atas' },
  ],
};

export const nav = [
  ['detail', 'Detail'],
  ['ukuran', 'Ukuran'],
  ['galeri', 'Galeri'],
];


export const details = {
  title: 'Product Details',
  prices: [
    { label: 'Harga (S - XXL)', value: 225000 },
    { label: 'Harga (3XL - 4XL)', value: 240000 },
  ],
  sizesTitle: 'Ukuran Tersedia',
  sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'],
  features: [
    { icon: 'check', title: 'Premium Quality', text: 'Material berkualitas tinggi dengan print awet' },
    { icon: 'palette', title: 'Exclusive Design', text: 'Desain eksklusif Birthday Fest Kimmy 2026' },
    { icon: 'heart', title: 'Bonus Item', text: 'Bonus 1 Random Birthday Card untuk pembelian 1 Birthday T-Shirt' },
    { icon: 'flame', title: 'Limited Edition', text: 'Pre-order terbatas sampai 24 Feb 2026' },
  ],
  bonus: {
    title: 'Bonus Birthday Card',
    text: 'Setiap pembelian Birthday T-Shirt mendapatkan bonus kartu ulang tahun Kimmy yang eksklusif dan limited edition!',
  },
  cta: 'Order di Tokopedia',
  note: 'Pengiriman setelah periode pre-order berakhir',
  noLink: 'Tautan Tokopedia segera ditambahkan.',
};

export const sizeChart = {
  title: 'Size Chart',
  desc: 'Pastikan ukuran yang kamu pilih sesuai',
  src: '/images/birthday/size-chart.jpg',
  alt: 'Regular T-Shirt Size Chart: S 45x68 cm, M 52x73, L 55x75, XL 60x75, 2XL 65x78, 3XL 70x78, 4XL 75x81 (lebar x panjang)',
};

const g = (n, label, alt) => ({ src: `/images/birthday/gallery-${n}.jpg`, label, alt });
export const gallery = {
  title: 'Product Gallery',
  desc: 'Dokumentasi visual Kimmy Birthday T-Shirt dari berbagai sudut dan pose',
  photos: [
    g(1, 'Kimmy BDT · Front Design', 'Desain depan Birthday T-Shirt Kimmy'),
    g(2, 'Kimmy BDT · Back Design', 'Desain belakang Birthday T-Shirt Kimmy bertuliskan Steadfast'),
    g(3, 'Kimmy BDT · Front Die', 'Kimmy memakai Birthday T-Shirt, tampak depan'),
    g(4, 'Kimmy BDT · Back Die', 'Kimmy memakai Birthday T-Shirt, tampak belakang'),
    g(5, 'Kimmy BDT · Side Die', 'Kimmy memakai Birthday T-Shirt, tampak samping'),
    g(6, 'Kimmy BDT · Pose', 'Kimmy berpose dengan Birthday T-Shirt'),
    g(7, 'Kimmy BDT · Pose', 'Kimmy berpose dengan tangan di kepala'),
    g(8, 'Kimmy BDT · Pose', 'Kimmy berpose menatap kamera'),
  ],
};

export const outro = {
  title: ['Rayakan Bersama', 'Kimmy'], // kata kedua tampil emas
  body:
    'Birthday T-Shirt Kimmy 2026 adalah merchandise spesial untuk merayakan hari istimewa Kimmy. Jadilah bagian dari perayaan ini dan dapatkan merchandise eksklusif yang penuh makna.',
  closing: 'Terima kasih telah mendukung Kimmy!',
  cta: 'Pre-Order Sekarang',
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
    a: ['Kimmy Birthday T-Shirt', 'Birthday Edition 2026', 'Bonus Birthday Card', 'Pre-order s.d. 24 Feb 2026', 'VYRÉZTA'],
    b: [`Mulai Rp${details.prices[0].value.toLocaleString('id-ID')}`, `Ukuran ${details.sizes[0]} – ${details.sizes[details.sizes.length - 1]}`, 'Cek size chart', 'VYRÉZTA'],
  },
  second: {
    a: ['Product Gallery', 'Berbagai sudut & pose', 'Foto produk', 'VYRÉZTA'],
    b: ['Happy Birthday Kimmy', 'Ulang tahun ke-16', 'Rayakan bersama', 'VYRÉZTA'],
  },
};
