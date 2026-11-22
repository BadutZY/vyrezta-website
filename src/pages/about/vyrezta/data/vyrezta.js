// ============================================================
//  About VYRÉZTA – seluruh data halaman ada di file ini.
//  Isi diadaptasi dari 3 halaman referensi (about, join, rules).
//  Ganti teks, nama project, dan struktur organisasi sesuai
//  kebutuhan tanpa menyentuh komponen.
//  Foto galeri: taruh di public/images/vyrezta/ lalu isi path-nya,
//  contoh '/images/vyrezta/kegiatan-1.jpg'. Kosong = ilustrasi bawaan.
// ============================================================

/* ---------- Saklar fitur ----------
   false = disembunyikan dari halaman (data & komponennya tetap ada, tinggal ubah ke true saat sudah resmi).
   orgMaintenance: true = bagan struktur tetap tampil, tetapi diberi status "sedang perbaikan". */
export const features = {
  nameStory: false,       // Cerita Nama
  logoMeaning: false,     // Arti Logo
  orgMaintenance: true,   // Struktur Organisasi: tab & bagan berstatus maintenance
};

export const about = {
  eyebrow: 'Tentang · Fanbase',
  title: 'VYRÉZTA',
  sub: 'Fanbase Victoria Kimberly',
  intro:
    'VYRÉZTA adalah fanbase yang berdiri untuk mendukung perjalanan Victoria Kimberly. Kami hadir sebagai ruang bagi para pendukung yang ingin berbagi semangat, saling menguatkan, dan menyaksikan perkembangan Kimmy dari waktu ke waktu.',
  quote:
    'Kami percaya bahwa setiap dukungan, sekecil apa pun, memiliki arti bagi langkah yang ia ambil di panggung maupun di luar panggung.',
  chips: ['Respect', 'Support', 'Positivity', 'Unity'],
  nav: [
    ['tentang', 'Tentang'],
    ['nama', 'Nama & Logo', () => features.nameStory || features.logoMeaning],
    ['nilai', 'Nilai'],
    ['gabung', 'Cara Bergabung'],
    ['struktur', 'Struktur', null, () => features.orgMaintenance],
    ['project', 'Project'],
    ['galeri', 'Galeri'],
    ['aturan', 'Guidelines'],
  ],
};

/* ---------- Cerita nama & arti logo ---------- */
export const nameStory = {
  eyebrow: 'Cerita nama',
  title: 'Cerita',
  accent: 'Nama',
  phrase: 'Glimmer Star of Victory',
  body: [
    'VYRÉZTA membawa filosofi "Glimmer Star of Victory", yang menggambarkan sinar kecil yang tumbuh menjadi bintang kemenangan.',
    'Nama ini dipilih untuk menggambarkan perjalanan yang pelan tapi pasti, seperti cahaya yang semakin terang saat mendekati tujuannya.',
  ],
};

export const logoMeaning = {
  eyebrow: 'Filosofi visual',
  title: 'Arti',
  accent: 'Logo',
  items: [
    {
      id: 'star',
      title: 'Bintang Emas',
      text: 'Melambangkan harapan dan tujuan yang ingin diraih oleh Victoria Kimberly. Cita-cita yang bersinar dan memandu perjalanan menuju kemenangan.',
    },
    {
      id: 'sun',
      title: 'Matahari',
      text: 'Menampilkan energi, kekuatan, dan kehangatan. Seperti sinarnya, dukungan untuk Kimmy diharapkan terus hadir dalam segala situasi.',
    },
    {
      id: 'petal',
      title: 'Kelopak Penopang',
      text: 'Melukiskan dukungan tulus, harapan dan doa yang menjaga mimpi agar tetap tumbuh. Bentuknya menyiratkan huruf "V", sebagai tanda awal nama Victoria Kimberly.',
    },
    {
      id: 'unite',
      title: 'Cahaya Kemenangan yang Menyatu',
      text: 'Keseluruhan elemen ini menyatu sebagai simbol dari cahaya kemenangan yang ingin dicapai bersama. Setiap bagian memiliki makna tersendiri, namun bersama-sama membentuk kekuatan yang utuh untuk mendukung perjalanan Victoria Kimberly.',
    },
  ],
};

/* ---------- Apa itu VYRÉZTA ---------- */
export const whatIs = {
  eyebrow: 'Apa itu VYRÉZTA?',
  title: 'Apa Itu',
  accent: 'VYRÉZTA?',
  desc: 'VYRÉZTA adalah fanbase dari Kimmy (Victoria Kimberly), sebuah komunitas yang dibangun atas dasar saling menghormati, dukungan penuh, dan positifitas yang tulus.',
  values: [
    { icon: 'heart', title: 'Respect', text: 'Kami menghormati Kimmy dan setiap anggota komunitas dengan kebaikan dan pertimbangan.' },
    { icon: 'star', title: 'Support', text: 'Kami mendukung Kimmy di setiap pencapaian, tantangan, dan kesuksesan.' },
    { icon: 'smile', title: 'Positivity', text: 'Kami menciptakan lingkungan yang positif dan merayakan kegembiraan serta menyebarkan semangat.' },
    { icon: 'users', title: 'Unity', text: 'Kami lebih kuat bersama, bersatu dalam passion dan dedikasi yang sama.' },
  ],
};

export const whoCan = {
  eyebrow: 'Terbuka untuk semua',
  title: 'Siapa yang Bisa',
  accent: 'Bergabung?',
  lead: 'Siapa saja yang tulus mendukung Victoria Kimberly dan menerapkan nilai-nilai VYRÉZTA bisa menjadi bagian dari komunitas ini.',
  points: [
    { icon: 'users', title: 'Tidak ada batasan usia', text: 'Fans dari segala usia dipersilakan.' },
    { icon: 'pin', title: 'Tidak ada batasan lokasi', text: 'VYRÉZTA adalah komunitas global.' },
    { icon: 'heart', title: 'Komitmen positif', text: 'Komitmen untuk berperilaku positif dan interaksi yang saling menghormati.' },
  ],
  closing:
    'Baik kamu baru mengenal perjalanan Kimmy atau sudah mengikutinya selama bertahun-tahun, kamu diterima di sini selama kamu berbagi nilai dan dedikasi kami.',
};

/* ---------- Keanggotaan ---------- */
export const membership = {
  eyebrow: 'Keanggotaan',
  title: 'Sistem',
  accent: 'Keanggotaan',
  desc: 'Memahami perbedaan antara pendukung publik dan anggota resmi.',
  tiers: [
    {
      id: 'public',
      tag: 'Terbuka',
      title: 'Pendukung Publik',
      icon: 'heart',
      items: [
        'Mengikuti dan mendukung Kimmy secara publik',
        'Berinteraksi dengan konten resmi VYRÉZTA',
        'Berpartisipasi dalam kampanye publik',
        'Tidak perlu registrasi',
      ],
    },
    {
      id: 'official',
      tag: 'Open Member',
      title: 'Anggota Resmi VYRÉZTA',
      icon: 'star',
      featured: true,
      items: [
        'Akses ke platform komunitas internal',
        'Berpartisipasi dalam proyek eksklusif',
        'Terlibat langsung dalam acara',
        'Kesempatan menjadi staff VYRÉZTA',
      ],
    },
  ],
  note: 'Registrasi diperlukan hanya saat periode Open Member.',
};

export const steps = {
  eyebrow: 'Open Member',
  title: 'Cara Menjadi',
  accent: 'Anggota Resmi',
  desc: 'Ikuti langkah-langkah ini ketika registrasi Open Member diumumkan.',
  list: [
    {
      icon: 'ig',
      title: 'Follow Media Sosial Resmi VYRÉZTA',
      text: 'Terhubung dengan Instagram, Twitter/X, dan channel resmi kami lainnya untuk tetap mendapat informasi tentang semua pengumuman dan update.',
    },
    {
      icon: 'calendar',
      title: 'Tunggu Pengumuman Open Member',
      text: 'Registrasi keanggotaan resmi dibuka secara berkala. Semua pengumuman akan dibagikan eksklusif melalui akun media sosial resmi kami.',
    },
    {
      icon: 'send',
      title: 'Isi Formulir Registrasi',
      text: 'Ketika registrasi dibuka, lengkapi formulir resmi yang disediakan melalui channel kami. Pastikan semua informasi akurat dan lengkap.',
    },
    {
      icon: 'clock',
      title: 'Proses Verifikasi',
      text: 'Tim kami akan meninjau aplikasi kamu. Proses ini mungkin memakan waktu karena kami dengan teliti memverifikasi setiap pengajuan untuk menjaga integritas komunitas.',
    },
    {
      icon: 'check',
      title: 'Konfirmasi Resmi',
      text: 'Anggota yang disetujui akan menerima konfirmasi resmi dan instruksi untuk bergabung dengan platform komunitas internal dan aktivitas.',
    },
  ],
  noteTitle: 'Catatan Penting',
  note: 'VYRÉZTA tidak menerima aplikasi keanggotaan di luar periode Open Member resmi. Formulir atau klaim registrasi dari sumber tidak resmi harus diabaikan.',
};

export const afterJoin = {
  eyebrow: 'Setelah bergabung',
  title: 'Apa yang Terjadi Setelah',
  accent: 'Kamu Bergabung?',
  desc: 'Keanggotaan resmi membuka kesempatan untuk membuat perbedaan nyata.',
  items: [
    { icon: 'users', title: 'Bergabung dengan Komunitas Internal', text: 'Terhubung dengan sesama anggota melalui platform khusus dimana kamu bisa berbagi ide, berkoordinasi untuk dukungan, dan membangun persahabatan yang langgeng.' },
    { icon: 'flag', title: 'Berpartisipasi dalam Proyek', text: 'Berkontribusi dalam proyek-proyek spesial seperti perayaan ulang tahun, acara milestone, inisiatif amal, dan kampanye kreatif.' },
    { icon: 'calendar', title: 'Keterlibatan dalam Acara', text: 'Terlibat dalam perencanaan dan pelaksanaan acara, dari pertemuan online hingga potensi meet-up dan aktivitas dukungan.' },
    { icon: 'flame', title: 'Menjadi Staff VYRÉZTA', text: 'Anggota yang berdedikasi mungkin memiliki kesempatan untuk bergabung dengan tim staff VYRÉZTA dan membantu membentuk masa depan komunitas kami.' },
  ],
};

/* ---------- Struktur organisasi (SEMENTARA / placeholder) ---------- */
// Pohon bersarang: { role, name, children: [...] }. Tambah/ubah sesuka hati,
// bentuk bagan akan menyesuaikan otomatis.
export const org = {
  eyebrow: 'Our structure',
  title: 'Struktur',
  accent: 'Organisasi',
  desc: 'Orang-orang di balik layar yang menjaga VYRÉZTA tetap hangat dan tertata.',
  badge: 'Contoh struktur · segera diperbarui',
  // Paling atas: pemilik
  owner: { role: 'Pemilik VYRÉZTA', name: 'Victoria Kimberly' },
  // Baris kedua: ketua & wakil ketua
  leaders: [
    { role: 'Ketua', name: '-' },
    { role: 'Wakil Ketua', name: 'Menyusul' },
  ],
  // Divisi (menyebar dari bawah ketua & wakil). Tiap divisi punya warna garis sendiri.
  // Tambah/hapus divisi atau anggota seperlunya; bagan menyesuaikan otomatis.
  divisions: [
    {
      name: 'Divisi Operasional', color: '#8B63C8',
      members: [
        { role: 'Admin & Moderator', name: 'Nama menyusul' },
        { role: 'Keuangan', name: 'Nama menyusul' },
      ],
    },
    {
      name: 'Divisi Kreatif', color: '#3F7FD1',
      members: [
        { role: 'Desain & Visual', name: 'Nama menyusul' },
        { role: 'Konten & Media Sosial', name: 'Nama menyusul' },
      ],
    },
    {
      name: 'Divisi Komunitas', color: '#E0803A',
      members: [
        { role: 'Event & Project', name: 'Nama menyusul' },
        { role: 'Humas & Kemitraan', name: 'Nama menyusul' },
      ],
    },
  ],
};

/* ---------- Project ---------- */
export const projects = {
  eyebrow: 'Our projects',
  title: 'VYRÉZTA',
  accent: 'Projects',
  desc: 'Berbagai project dan kegiatan yang kami selenggarakan untuk mendukung Victoria Kimberly.',
  list: [
    { tag: '#P1nn4clePursuit', text: 'Perayaan istimewa untuk hari ulang tahun Victoria Kimberly', icon: 'star' },
    { tag: '#SaishoNoRamune', text: 'Dukungan berkelanjutan dalam setiap penampilan dan event', icon: 'music' },
    { tag: '#Vishalarasa', text: 'Merayakan milestone penting dalam perjalanan bersama', icon: 'flag' },
    { tag: '#Aurora100kmAway', text: 'Perjalanan Kimmy menuju cahaya yang ditunggu', icon: 'sun' },
  ],
};

/* ---------- Galeri ---------- */
export const gallery = {
  eyebrow: 'Dokumentasi',
  title: 'Galeri',
  accent: 'Kegiatan',
  desc: 'Dokumentasi momen-momen berharga dalam perjalanan kami mendukung Victoria Kimberly.',
  photos: [
    { src: '/about-vyrezta/fotos/kegiatan1.jpg', caption: 'Foto kegiatan 01' },
    { src: '/about-vyrezta/fotos/kegiatan2.jpg', caption: 'Foto kegiatan 02' },
    { src: '/about-vyrezta/fotos/kegiatan3.jpg', caption: 'Foto kegiatan 03' },
    { src: '/about-vyrezta/fotos/kegiatan4.jpg', caption: 'Foto kegiatan 04' },
    { src: '/about-vyrezta/fotos/kegiatan5.jpg', caption: 'Foto kegiatan 05' },
    { src: '/about-vyrezta/fotos/kegiatan6.jpg', caption: 'Foto kegiatan 06' },
    { src: '/about-vyrezta/fotos/kegiatan7.jpg', caption: 'Foto kegiatan 07' },
    { src: '/about-vyrezta/fotos/kegiatan8.jpg', caption: 'Foto kegiatan 08' },
    { src: '/about-vyrezta/fotos/kegiatan9.jpg', caption: 'Foto kegiatan 09' },
    { src: '/about-vyrezta/fotos/kegiatan10.jpg', caption: 'Foto kegiatan 10' },
    { src: '/about-vyrezta/fotos/kegiatan11.jpg', caption: 'Foto kegiatan 11' },
    { src: '/about-vyrezta/fotos/kegiatan12.jpg', caption: 'Foto kegiatan 12' },
  ],
  followLabel: 'Follow us',
};

/* ---------- Community Guidelines ---------- */
export const rules = {
  eyebrow: 'Community guidelines',
  title: 'Community',
  accent: 'Guidelines',
  hello: 'Halo, sahabat VYRÉZTA!',
  intro: [
    'Selamat datang di rumah kita bersama, komunitas yang dibangun atas dasar cinta dan dukungan untuk Victoria Kimberly. Di sini, kita semua adalah keluarga yang saling mendukung, menghargai, dan merayakan setiap pencapaian bersama.',
    'VYRÉZTA adalah ruang aman di mana kita bisa mengekspresikan kecintaan kita dengan cara yang positif dan bertanggung jawab. Guidelines ini dibuat bukan untuk membatasi, tapi untuk memastikan kita semua merasa nyaman dan bahagia di sini.',
    'Mari kita jaga kehangatan komunitas ini dengan saling mengingatkan dan mendukung satu sama lain. Karena VYRÉZTA bukan hanya tentang mendukung Kimmy tapi juga tentang tumbuh bersama sebagai keluarga yang solid!',
  ],
  list: [
    { icon: 'heart', title: 'Menghormati Kimmy sebagai Individu', text: 'Kimmy adalah manusia dengan perasaan dan kehidupan pribadi. Mari kita dukung karirnya dengan penuh kasih sayang, namun tetap menghargai batasan pribadinya. Support yang tulus adalah support yang menghormati.' },
    { icon: 'flag', title: 'Menjaga Privasi', text: 'Jangan menyebarkan informasi pribadi Kimmy yang bersifat sensitif seperti alamat rumah, nomor telepon, atau jadwal pribadi. Privasi adalah hak setiap orang, termasuk idola kita.' },
    { icon: 'hash', title: 'Tidak Menyebarkan Rumor atau Drama', text: 'Hindari menyebarkan gosip, hoaks, atau drama yang tidak jelas sumbernya. Jika kamu mendengar sesuatu yang meragukan, lebih baik tanyakan kepada admin atau cari sumber resmi sebelum berbagi.' },
    { icon: 'users', title: 'Bersikap Sopan Sesama Anggota', text: 'Kita semua di sini karena cinta yang sama kepada Kimmy. Perbedaan pendapat itu wajar, tapi mari selalu saling menghormati dan menjaga suasana hangat di komunitas kita.' },
    { icon: 'smile', title: 'Mendukung dengan Cara Positif', text: 'Dukung Kimmy dengan cara yang menyehatkan, tidak berlebihan, tidak memaksa, dan tidak merugikan diri sendiri. Support yang terbaik adalah yang membuat kita dan Kimmy sama-sama bahagia!' },
    { icon: 'check', title: 'Mengikuti Arahan Admin & Staff', text: 'Admin dan staff VYRÉZTA bekerja keras untuk menjaga komunitas tetap nyaman. Mohon ikuti arahan mereka dan percayakan keputusan yang dibuat untuk kebaikan bersama.' },
    { icon: 'star', title: 'Menjaga Nama Baik VYRÉZTA', text: 'Setiap tindakan kita di media sosial mencerminkan VYRÉZTA sebagai komunitas. Mari jadi fans yang membanggakan, dengan tetap sopan, bijak, dan positif di manapun kita berinteraksi.' },
  ],
  closingTitle: 'Bersama Kita VYRÉZTA!',
  closing: [
    'Guidelines ini dibuat dengan penuh kasih sayang untuk kenyamanan kita semua. Dengan mengikuti panduan ini, kita tidak hanya mendukung Kimmy dengan cara yang terbaik, tapi juga menciptakan lingkungan yang hangat dan positif untuk sesama anggota VYRÉZTA.',
    'Terima kasih sudah menjadi bagian dari keluarga VYRÉZTA. Mari kita terus tumbuh dan bersinar bersama!',
  ],
};

/* ---------- Penutup ---------- */
export const outro = {
  eyebrow: 'Perjalananmu',
  title: 'Perjalananmu Dimulai',
  accent: 'dari Sini',
  text: [
    'Baik kamu memilih untuk mendukung Kimmy sebagai fans publik atau bergabung sebagai anggota resmi VYRÉZTA, dedikasi kamu sangat berarti. Setiap kata penyemangat, setiap tindakan kebaikan, dan setiap momen dukungan berkontribusi pada sesuatu yang indah.',
    'Tetap terhubung dengan channel resmi kami, terapkan nilai-nilai respect dan positivity, dan ingatlah bahwa menjadi bagian dari VYRÉZTA adalah tentang merayakan perjalanan Kimmy dengan hati dan keaslian.',
  ],
  welcome: 'Selamat datang di keluarga VYRÉZTA.',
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
    a: ['Respect', 'Support', 'Positivity', 'Unity', 'VYRÉZTA'],
    b: ['Fanbase Victoria Kimberly', 'Tanpa batas usia', 'Tanpa batas lokasi', 'VYRÉZTA'],
  },
  second: {
    a: ['Open Member', 'Komunitas internal', 'Proyek & acara', 'Jadi staff VYRÉZTA', 'VYRÉZTA'],
    b: ['Tim di balik layar', 'Project untuk Kimmy', 'Galeri kegiatan', 'Community guidelines', 'VYRÉZTA'],
  },
};
