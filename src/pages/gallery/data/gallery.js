// ============================================================
//  VYRÉZTA – Halaman Gallery
//  Semua teks dan daftar foto ada di file ini.
//
//  Foto ada di  public/images/gallery/  (kimmy1.jfif ... kimmy15.jfif).
//
//  Cara mengganti / menambah foto:
//   1. Taruh file foto di  public/images/gallery/
//   2. Isi `src` pada foto yang bersangkutan, contoh:
//        src: '/images/gallery/kimmy16.jfif'
//   3. Ubah `title`, `caption`, `tag`, `alt`, atau `album` sesuai kebutuhan.
//  `src` kosong = memakai ilustrasi bawaan (nomor + lambang VYRÉZTA).
//
//  Filter album dan jumlah foto dibuat otomatis: tinggal tambah / hapus item
//  pada `photos`. Tata letak otomatis: tiap baris penuh 100% lebar, lebar foto mengikuti rasio aslinya (tidak dipotong).
//  Urutan foto di bawah = urutan tampil di tab "Semua".
// ============================================================

export const hero = {
  eyebrow: 'Dokumentasi',
  kicker: 'VYRÉZTA',
  title: 'Gallery',
  sub: 'Potret Kimmy dari dekat',
  intro:
    'Dari kostum yang rapi sampai tawa kecil di sela persiapan, setiap foto menyimpan satu potongan cerita yang jarang terlihat dari jauh. Telusuri, lalu klik foto mana pun untuk melihatnya lebih besar.',
  // id foto yang tampil sebagai kolase di hero (3 foto)
  featured: ['g12', 'g14', 'g03'],
};

// `id` dipakai untuk filter. Urutan tombol filter mengikuti urutan di sini.
export const albums = [
  { id: 'semua', label: 'Semua', icon: 'image' },
  { id: 'kostum', label: 'Kostum', icon: 'shirt' },
  { id: 'backstage', label: 'Backstage', icon: 'camera' },
  { id: 'seharihari', label: 'Sehari-hari', icon: 'smile' },
];

// ratio = lebar / tinggi (hanya untuk ilustrasi bawaan dan ukuran awal di penampil;
// jika `src` terisi, rasio asli foto dipakai otomatis).
// alt = deskripsi singkat untuk pembaca layar (apa yang tampak di foto).
export const photos = [
  { id: 'g14', album: 'kostum', tag: 'Kostum', title: 'Biru Toska dan Peace',
    caption: 'Kostum biru toska berkerah putih, hiasan rambut senada, dan tanda peace yang ceria.',
    alt: 'Kimmy berkostum biru toska berkerah putih, membuat tanda peace ke arah kamera',
    src: '/images/gallery/kimmy14.jfif', ratio: 0.7506 },
  { id: 'g01', album: 'seharihari', tag: 'Sehari-hari', title: 'Salam dari Dekat',
    caption: 'Kaus merah, tanda peace di depan mata, dan senyum kecil yang sulit dilupakan.',
    alt: 'Kimmy berkaus merah membuat tanda peace di dekat matanya',
    src: '/images/gallery/kimmy1.jfif', ratio: 0.7597 },
  { id: 'g04', album: 'seharihari', tag: 'Sehari-hari', title: 'Kedipan Kecil',
    caption: 'Sebelah mata mengedip, pipi bersandar di tangan: manis tanpa perlu banyak kata.',
    alt: 'Kimmy mengedip dengan pipi bersandar di tangan, memakai atasan hitam bergaris putih',
    src: '/images/gallery/kimmy4.jfif', ratio: 0.7500 },
  { id: 'g08', album: 'seharihari', tag: 'Sehari-hari', title: 'Pipi Menggembung',
    caption: 'Rambut bob pendek, tank top putih, dan ekspresi gemas yang bikin ikut tersenyum.',
    alt: 'Kimmy berambut bob pendek dan tank top putih dengan pipi menggembung',
    src: '/images/gallery/kimmy8.jfif', ratio: 0.7512 },
  { id: 'g06', album: 'seharihari', tag: 'Perjalanan', title: 'Perjalanan yang Tenang',
    caption: 'Duduk di kursi mobil dengan kalung mutiara, diterangi cahaya lembut dari jendela.',
    alt: 'Kimmy di dalam mobil memakai atasan rajut hitam dan kalung mutiara',
    src: '/images/gallery/kimmy6.jfif', ratio: 0.7500 },
  { id: 'g07', album: 'seharihari', tag: 'Perjalanan', title: 'Jempol untuk Kamu',
    caption: 'Kaus pink, boneka dalam pelukan, dan jempol terangkat dari dalam mobil.',
    alt: 'Kimmy berkaus pink di mobil, memeluk boneka sambil mengacungkan jempol',
    src: '/images/gallery/kimmy7.jfif', ratio: 0.7506 },
  { id: 'g12', album: 'kostum', tag: 'Kostum', title: 'Kostum Bergaris Emas',
    caption: 'Kostum biru tua bergaris dengan list emas dan hiasan rambut hitam; satu mata mengedip ke kamera.',
    alt: 'Kimmy berkostum biru tua bergaris dengan list emas dan hiasan rambut hitam, mengedip ke kamera',
    src: '/images/gallery/kimmy12.jfif', ratio: 1.3322 },
  { id: 'g10', album: 'backstage', tag: 'Backstage', title: 'Blus Renda Putih',
    caption: 'Blus renda putih dan kalung salib kecil, duduk di antara deretan kursi hijau.',
    alt: 'Kimmy memakai blus renda putih dan kalung kecil, duduk di dekat kursi hijau',
    src: '/images/gallery/kimmy10.jfif', ratio: 0.7506 },
  { id: 'g02', album: 'seharihari', tag: 'Sehari-hari', title: 'Remang yang Hangat',
    caption: 'Potret dalam cahaya redup dengan tatapan tenang; sederhana, tapi terasa dekat.',
    alt: 'Potret close-up Kimmy dalam cahaya redup',
    src: '/images/gallery/kimmy2.jfif', ratio: 0.7506 },
  { id: 'g11', album: 'kostum', tag: 'Kostum', title: 'Gaun Kotak-Kotak Biru',
    caption: 'Gaun kotak-kotak biru muda dengan jepit rambut biru; senyumnya ikut mencerahkan foto.',
    alt: 'Kimmy memakai gaun kotak-kotak biru muda dan jepit rambut biru sambil tersenyum',
    src: '/images/gallery/kimmy11.jfif', ratio: 0.7536 },
  { id: 'g13', album: 'backstage', tag: 'Backstage', title: 'Ruang yang Lengang',
    caption: 'Camisole renda kuning pucat di ruangan berkursi ungu, dengan tatapan menunduk yang tenang.',
    alt: 'Kimmy berkamisol renda kuning pucat di ruangan dengan kursi ungu, menunduk',
    src: '/images/gallery/kimmy13.jfif', ratio: 0.7506 },
  { id: 'g09', album: 'backstage', tag: 'Backstage', title: 'Tatapan dari Balik Poni',
    caption: 'Dekat sekali: sorot mata di balik poni, dengan lampu-lampu ruangan gelap di belakangnya.',
    alt: 'Close-up mata Kimmy di balik poni, latar ruangan gelap dengan lampu',
    src: '/images/gallery/kimmy9.jfif', ratio: 0.7506 },
  { id: 'g03', album: 'backstage', tag: 'Backstage', title: 'Siap Beraksi',
    caption: 'Berkacamata, kaus hitam, dan pita kuning di lengan; duduk santai sambil memberi tanda peace.',
    alt: 'Kimmy berkacamata dan berkaus hitam dengan pita kuning di lengan, duduk dan membuat tanda peace',
    src: '/images/gallery/kimmy3.jfif', ratio: 0.7500 },
  { id: 'g05', album: 'seharihari', tag: 'Sehari-hari', title: 'Rebahan Sebentar',
    caption: 'Berbaring santai di antara bantal, dengan jaket gelap berkerah ala seragam.',
    alt: 'Kimmy berbaring di antara bantal memakai jaket gelap berkerah',
    src: '/images/gallery/kimmy5.jfif', ratio: 0.7500 },
  { id: 'g15', album: 'seharihari', tag: 'Sehari-hari', title: 'Bersembunyi di Balik Boneka',
    caption: 'Setengah wajah menyelip di balik boneka koala, satu tangan membentuk tanda peace.',
    alt: 'Kimmy menyembunyikan separuh wajah di balik boneka koala sambil membuat tanda peace',
    src: '/images/gallery/kimmy15.jfif', ratio: 0.7506 },
];


export const cta = {
  eyebrow: 'Ceritamu',
  title: 'Punya Foto',
  accent: 'Kenangan?',
  text: [
    'Galeri ini tumbuh dari kontribusi komunitas. Jika kamu punya dokumentasi kegiatan yang ingin ditampilkan, sampaikan lewat tiket aspirasi atau hubungi pengurus VYRÉZTA.',
  ],
  welcome: 'Setiap momen layak dikenang.',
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
    a: ['Gallery VYRÉZTA', `${photos.length} foto Kimmy`, `${albums.length - 1} album`, 'Kostum & backstage', 'VYRÉZTA'],
    b: ['Filter per album', 'Klik untuk memperbesar', 'Geser antar foto', 'VYRÉZTA'],
  },
};
