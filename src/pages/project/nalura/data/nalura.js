// ============================================================
//  #NaluraXVI – semua teks halaman ada di file ini.
//  Halaman ini memakai tema warna senja (oranye) khusus Seitansai Kimmy.
//  Ganti teks, cover, foto, dan video di sini tanpa menyentuh komponen.
// ============================================================

export const hero = {
  tagline: 'STS Project · 2026',
  title: ['Nalura', 'XVI'],
  sub: 'De Anima Lenta',
  quote: 'Seitansai',
  desc: 'Sebuah perayaan ulang tahun yang mengundang kamu berhenti sejenak — duduk di bawah langit senja, merasakan ketenangan, dan hadir sepenuhnya bersama Kimmy.',
  hashtag: '#NaluraXVIDeAnimaLenta',
  // Taruh cover di public/images/nalura/cover.jpg lalu tulis: '/images/nalura/cover.jpg'
  // Kosongkan untuk memakai ilustrasi bawaan.
  cover: '/project/nalura/fotos/cover.png',
  coverAlt: 'Cover project Nalura XVI - De Anima Lenta',
};

export const nav = [
  ['tentang', 'Tentang'],
  ['dokumentasi', 'Dokumentasi'],
  ['moment', "Kimmy's Moment"],
  ['family', 'VYRÉZTA Family'],
  ['video', 'Video'],
];

export const about = {
  eyebrow: 'Tentang project',
  title: 'Tentang',
  accent: 'Project',
  paragraphs: [
    'Langkah di bawah langit yang merona senja ini adalah langkah menuju ketenangan. Meninggalkan hiruk-pikuk sejenak, Kimmy memilih berhenti di bawah pohon tua — sebuah undangan sederhana untuk hadir sepenuhnya pada momen yang ada. Cahaya senja tidak hanya menerangi jalan, tetapi juga menghangatkan hati dengan harapan akan kedamaian.',
    "Di bawah kanopi daun yang mulai menguning, keputusan untuk 'berhenti' perlahan menjadi nyata. Setiap lipatan alas piknik terasa seperti simbol melepaskan beban — sebuah tindakan kecil namun sadar untuk menciptakan ruang tenang bagi diri sendiri. Bukan sekadar tempat singgah, melainkan cara Kimmy menata ulang apa yang penting di dalam hatinya. Dalam sunyi senja, ia berani mendengarkan kembali bisikan jiwanya.",
    'Melalui lensa kamera analog, Kimmy tidak hanya memotret. Ia menangkap kehadiran. Setiap klik adalah penegasan bahwa momen ini benar-benar dijalani. Bukan untuk dinilai, melainkan untuk disimpan sebagai kenangan yang jujur. Di sanalah waktu terasa melambat, dan kebahagiaan hadir dalam kesederhanaan yang dipilih dengan hati.',
  ],
  keywords: [
    { icon: 'clock', label: 'Berhenti sejenak' },
    { icon: 'sun', label: 'Hadir sepenuhnya' },
    { icon: 'heart', label: 'Melepaskan beban' },
  ],
};

// Taruh foto di public/images/nalura/ lalu isi src, contoh: '/images/nalura/doc-1.jpg'. Kosong = ilustrasi bawaan.
const slots = (n, label) => Array.from({ length: n }, (_, i) => ({ src: '', caption: `${label} ${String(i + 1).padStart(2, '0')}` }));

export const docs = {
  eyebrow: 'Dokumentasi',
  title: 'Dokumentasi',
  accent: 'Project',
  desc: 'Sudut-sudut senja yang kami siapkan untuk Kimmy.',
  photos: [
    { src: '/project/nalura/fotos/project1.jpg', caption: 'Dokumentasi 01' },
    { src: '/project/nalura/fotos/project2.jpg', caption: 'Dokumentasi 02' },
    { src: '/project/nalura/fotos/project3.jpg', caption: 'Dokumentasi 03' },
    { src: '/project/nalura/fotos/project4.jpg', caption: 'Dokumentasi 04' },
  ],
};

export const moment = {
  eyebrow: 'Momen',
  title: "Kimmy's",
  accent: 'Moment',
  desc: 'Potongan-potongan hadir yang terekam hari itu.',
  photos: [
    { src: '/project/nalura/fotos/kimmy1.jpeg', caption: 'Moment 01' },
    { src: '/project/nalura/fotos/kimmy2.jpeg', caption: 'Moment 02' },
    { src: '/project/nalura/fotos/kimmy3.jpeg', caption: 'Moment 03' },
    { src: '/project/nalura/fotos/kimmy4.jpeg', caption: 'Moment 04' },
  ],
};

export const family = {
  eyebrow: 'Keluarga',
  title: 'VYRÉZTA',
  accent: 'Family',
  desc: 'Berkumpul, duduk bersama, dan merayakan.',
  photos: [
    { src: '/project/nalura/fotos/fanbase1.jpeg', caption: 'Family 01' },
    { src: '/project/nalura/fotos/fanbase2.jpeg', caption: 'Family 02' },
  ],
};

export const video = {
  eyebrow: 'Video',
  title: 'Video',
  accent: '',
  desc: '',
  videoLabel: 'Nalura XVI - De Anima Lenta',
  // Isi salah satu agar video bisa diputar:
  youtubeId: '', // bagian setelah "v=" pada link YouTube
  src: '/project/nalura/videos/dokumentasi.mp4', //       atau file di /public, contoh: '/images/nalura/video.mp4'
};

export const outro = {
  line: 'Di sanalah waktu terasa melambat,',
  accent: 'dan kebahagiaan hadir dalam kesederhanaan.',
  tag: '#NaluraXVIDeAnimaLenta',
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
    a: ['Nalura XVI', 'De Anima Lenta', 'Seitansai Kimmy', 'Langit senja', 'VYRÉZTA'],
    b: ['Berhenti sejenak', 'Hadir sepenuhnya', 'Melepaskan beban', 'Kamera analog', 'VYRÉZTA'],
  },
  second: {
    a: ['Dokumentasi project', 'Kimmy\'s Moment', 'VYRÉZTA Family', 'Video', 'VYRÉZTA'],
    b: ['Berkumpul bersama', 'Duduk bersama', 'Merayakan senja', 'VYRÉZTA'],
  },
};
