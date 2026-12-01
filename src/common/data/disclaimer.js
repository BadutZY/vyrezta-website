/* ---------------------------------------------------------------
   DISCLAIMER & KREDIT
   Tampil sebagai modal di tengah layar saat website pertama dibuka
   (sekali per sesi, harus menekan tombol "Saya mengerti"), sebagai
   section di halaman utama, dan sebagai teks di footer.
   Ubah teks hanya di sini; komponennya ada di common/components/Disclaimer.jsx.
---------------------------------------------------------------- */
export const disclaimer = {
  title: 'Disclaimer Penting',
  headline: 'Website ini BUKAN platform resmi VYRÉZTA.',
  lead: 'Sebelum masuk, mohon baca informasi singkat berikut.',
  noticeButton: 'Saya mengerti',
  noticeHint: 'Tekan tombol di atas untuk melanjutkan ke website.',
  /* Dipakai oleh section disclaimer di halaman utama */
  points: [
    'Website ini bukan merupakan platform resmi, tidak dikelola oleh, dan tidak memiliki afiliasi maupun kerja sama dalam bentuk apa pun dengan pihak official fanbase VYRÉZTA yang asli.',
    'Website ini murni proyek simulasi atau eksplorasi desain untuk kebutuhan portofolio pribadi pengembang semata. Tidak digunakan untuk kepentingan komersial maupun operasional publik.',
    'Referensi desain antarmuka (UI/UX) website ini terinspirasi dari Cavallery.',
  ],
  /* Dipakai oleh modal saat website dibuka (nama ikon ada di common/components/Icons.jsx) */
  items: [
    {
      icon: 'flag',
      title: 'Bukan platform resmi',
      text: 'Tidak dikelola dan tidak berafiliasi dengan pihak official fanbase VYRÉZTA yang asli.',
    },
    {
      icon: 'palette',
      title: 'Proyek portofolio',
      text: 'Simulasi atau eksplorasi desain untuk portofolio pribadi, bukan untuk kepentingan komersial maupun operasional publik.',
    },
    {
      icon: 'heart',
      title: 'Kredit desain',
      text: 'Referensi UI/UX website ini terinspirasi dari Cavallery.',
    },
  ],
  credit: 'Kredit desain: UI/UX terinspirasi dari website Cavallery.',
  /* Dipakai oleh teks disclaimer di footer (tampil di semua halaman) */
  footerLabel: 'Disclaimer',
  short: 'Website ini tidak dikelola oleh dan tidak berafiliasi dengan fanbase VYRÉZTA yang asli. Ini adalah proyek simulasi desain untuk portofolio pribadi, tidak untuk kepentingan komersial maupun operasional publik.',
};