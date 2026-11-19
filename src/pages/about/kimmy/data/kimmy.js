// ============================================================
//  About Kimmy – seluruh data halaman ada di file ini.
//  PENTING: isi di bawah ini adalah CONTOH (placeholder).
//  Ganti dengan data asli. Foto: taruh di public/images/kimmy/
//  lalu tulis path-nya, contoh: '/images/kimmy/profil.jpg'
//  Biarkan '' (kosong) untuk memakai ilustrasi bawaan.
// ============================================================

export const kimmy = {
  name: 'KIMMY',
  subName: 'Official Kimmy Profile',
  eyebrow: 'Profil · Kimmy',
  followUrl: '#',
  photo: '/about-kimmy/fotos/kimmy2.jfif',
  thumbs: [
    '/about-kimmy/fotos/kimmy1.jfif',
    '/about-kimmy/fotos/kimmy3.jfif'
  ],
  jikoshoukai: {
    kicker: 'Perkenalan',
    audio: '/audio/jikoshoukai-kimmy.mp3',
    lines: ['Baby Hamster', 'yang lincah', 'aku akan berlari-lari di pikiranmu!'],
    accentLine: 0,
  },
  info: [
    ['Nama Lengkap', 'Victoria Kimberly Lukitama'],
    ['Nama panggilan', 'Kimmy'],
    ['Tanggal lahir', '8 Maret 2010'],
    ['Kota asal', 'Jakarta, Indonesia'],
    ['Golongan darah', 'AB'],
    ['Zodiak', 'Pisces'],
    ['Tinggi badan', '162 cm'],
    ['Tim', 'Team Passion'],
  ],
  socials: [
    { id: 'x', label: 'X', href: 'https://x.com/Kimmy_JKT48' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/jkt48.kimmy' },
    { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@jkt48.kimmy' },
    { id: 'threads', label: 'Threads', href: 'https://www.threads.com/@jkt48.kimmy' },
    { id: 'idn', label: 'IDN Live', href: 'https://www.idn.app/jkt48_kimmy', img: '/images/icons/idn-live.png' },
    { id: 'showroom', label: 'Showroom', href: 'https://www.showroom-live.com/room/profile?room_id=510073', img: '/images/icons/showroom.png' },
  ],
  debutVideo: { title: "Kimmy's Video Debut" },
  journey: [
    { year: '2023', badge: 'Trainee', title: 'Trainee', sub: 'Langkah pertama', photo: '/about-kimmy/fotos/kimmy-trainee.webp' },
    { year: '2025', badge: 'Inti', title: 'Member Inti', sub: 'Di promosikan menjadi member inti', photo: '/about-kimmy/fotos/kimmy-member-inti.webp' },
    { year: '2026', badge: 'Passion', badgeTop: 'JKT48', title: 'Team Passion', sub: 'Team Passion', photo: '/about-kimmy/fotos/kimmy-passion.webp', fire: true },
  ],
  stage: {
    // photo: path foto setlist, contoh '/images/about-kimmy/setlist/setlist-01.jpg'
    // (taruh file di public/images/about-kimmy/setlist/). Kosong = placeholder.
    setlists: [
      { title: 'Pertaruhan Cinta', photo: 'https://images.genius.com/1cc0b5fb65b4a34c97e85363a7a8b5ea.1000x1000x1.png' },
      { title: 'Passion 200%', photo: 'https://cavallery.id/images/passion.jpg' },
      { title: 'Ramune No Namikata', photo: 'https://i1.sndcdn.com/artworks-zlqyEUnbc3NMUlcn-RyxjyA-t240x240.jpg' },
      { title: 'Renai Kinshi Jourei', photo: 'https://cavallery.id//images/rkj.jpg' },
      { title: 'Te wo Tsunaginagara', photo: 'https://cavallery.id/images/twt.jpg' },
      { title: 'Kira-Kira Girls', photo: 'https://pbs.twimg.com/media/G53vOrYaUAAw1wU?format=jpg&name=large' },
      { title: 'Aitakatta', photo: 'https://t2.genius.com/unsafe/781x0/https%3A%2F%2Fimages.genius.com%2F47f1868f021877bd97e8660369c99676.1000x1000x1.jpg' },
      { title: 'Pajama Drive', photo: 'https://cavallery.id/images/pajama.jpg' },
    ],
  },
  // Social media kini diatur di src/pages/about/kimmy/data/kimmySocial.js
  // Pita teks berjalan. `first` = di antara Social Media dan Featured Videos,
  // `second` = di antara Featured Videos dan Milestone. Teks harus sesuai isi section.
  marquees: {
    first: {
      a: ['Social media Kimmy', 'X & TikTok', 'Update terbaru', 'Featured videos', 'VYRÉZTA'],
      b: ['Vlog Kimmy', 'Show practice', 'Momen terbaik', 'VYRÉZTA'],
    },
    second: {
      a: ['Milestone Kimmy', 'Trainee Gen 12', 'Debut 17 Desember 2023', 'Naik Member Inti', 'VYRÉZTA'],
      b: ['Jejak langkah', '2023 – 2026', 'Panggung & momen', 'VYRÉZTA'],
    },
  },
  // Milestone: urut dari lama ke baru. highlight: true = kartu berwarna khusus.
  // photo: foto ada di public/about-kimmy/milestone/ . pos: bagian foto yang jadi fokus saat dipotong persegi
  // (contoh 'center 25%' = sedikit ke atas, cocok untuk foto portrait).
  milestones: [
    { year: '2023', date: '18 November 2023', title: 'Di Perkenalkan sebagai Trainee JKT48 Gen 12', desc: 'Di Perkenalkan Pada Event Jak Japan Matsuri 2023', photo: '/about-kimmy/milestone/01-perkenalan-trainee-gen12.webp', pos: 'center 20%', polaroid: '18 November 2023' },
    { year: '2023', date: '1 Desember 2023', title: 'Youtube JKT48', desc: 'JKT48 12th Generation Profile: Kimmy', photo: '/about-kimmy/milestone/02-youtube-jkt48.webp', pos: 'center', polaroid: '1 Desember 2023' },
    { year: '2023', date: '17 Desember 2023', title: 'Debut Sebagai Trainee JKT48 Gen 12', desc: 'FLOWERFUL - JKT48 12th Anniversary Concert, Membawakan Lagu Kimi to Niji to Taiyo to - Bersama Kamu, Pelangi dan Mentari', photo: '/about-kimmy/milestone/03-debut-trainee-gen12.webp', pos: 'center', polaroid: '17 Desember 2023', highlight: true, tag: 'Debut' },
    { year: '2023', date: '27 Desember 2023', title: 'Debut di Theater Sebagai Trainee JKT48 Gen 12', desc: 'Membawakan Lagu Kimi To Niji To Taiyo To - Bersama Kamu, Pelangi Dan Mentari', photo: '/about-kimmy/milestone/04-debut-theater.webp', pos: 'center 25%', polaroid: '27 Desember 2023', highlight: true, tag: 'Debut' },
    { year: '2024', date: '18 Februari 2024', title: 'Shonichi IDN Live', desc: 'Bersama Lily, Nachia, & Nala', photo: '/about-kimmy/milestone/05-shonichi-idn-live.webp', pos: 'center', polaroid: '18 Februari 2024' },
    { year: '2024', date: '19 Februari 2024', title: 'Shonichi Showroom Live', desc: 'Bersama Fritzy, Nala, & Erine', photo: '/about-kimmy/milestone/06-shonichi-showroom-live.webp', pos: 'center', polaroid: '19 Februari 2024' },
    { year: '2024', date: '1 Maret 2024', title: 'Shonichi Setlist Aitakatta', desc: 'Tampil Unit Song Glass No I Love You & Senaka Kara Dakishimete', photo: '/about-kimmy/milestone/07-shonichi-aitakatta.webp', pos: 'center 30%', polaroid: '1 Maret 2024' },
    { year: '2024', date: '8 Maret 2024', title: 'Ulang Tahun ke-14', desc: '#P1nn4clePursuit', photo: '/about-kimmy/milestone/08-ulang-tahun-14.webp', pos: 'center 30%', polaroid: '8 Maret 2024' },
    { year: '2024', date: '16 Maret 2024', title: 'Shonichi Theater Event JKT48 School', desc: '', photo: '/about-kimmy/milestone/09-shonichi-jkt48-school.webp', pos: 'center 30%', polaroid: '16 Maret 2024' },
    { year: '2024', date: '20 Maret 2024', title: 'Shonichi Off Air', desc: 'Di Mukashi Fest Vol. 3', photo: '/about-kimmy/milestone/10-shonichi-off-air.webp', pos: 'center', polaroid: '20 Maret 2024' },
    { year: '2024', date: '30 Maret 2024', title: 'Shonichi Video Call', desc: '', photo: '/about-kimmy/milestone/11-shonichi-video-call.webp', pos: 'center 35%', polaroid: '30 Maret 2024' },
    { year: '2024', date: '11 Mei 2024', title: 'Shonichi MnG & 2Shoot', desc: 'Spring Has Come', photo: '/about-kimmy/milestone/12-shonichi-mng-2shoot.webp', pos: 'center 25%', polaroid: '11 Mei 2024' },
    { year: '2024', date: '20 Juni 2024', title: 'Shonichi Setlist Pajama Drive', desc: 'Tampil Unit Song Tensi No Shippo', photo: '/about-kimmy/milestone/13-shonichi-pajama-drive.webp', pos: 'center 30%', polaroid: '20 Juni 2024' },
    { year: '2024', date: '30 September 2024', title: 'Shonichi OFC Event', desc: 'SUDDEN VERSUS #2 - The Wild Hunt', photo: '/about-kimmy/milestone/14-shonichi-ofc-event.webp', pos: 'center', polaroid: '30 September 2024' },
    { year: '2024', date: '28 November 2024', title: 'JKT48 TV', desc: 'Breakfast Time With Kimmy - Aurellia', photo: '/about-kimmy/milestone/15-jkt48-tv.webp', pos: 'center', polaroid: '28 November 2024' },
    { year: '2025', date: '19 Januari 2025', title: 'Shonichi Setlist Ramune No Nomikata', desc: 'Tampil Unit Song Usotsuki Na Dachou', photo: '/about-kimmy/milestone/16-shonichi-ramune.webp', pos: 'center 35%', polaroid: '19 Januari 2025' },
    { year: '2025', date: '24 Mei 2025', title: 'Shonichi Te Wo Tsunaginagara', desc: 'Tampil Unit Song Glory Days & Choco No Yukue', photo: '/about-kimmy/milestone/17-shonichi-te-wo.webp', pos: 'center 30%', polaroid: '24 Mei 2025' },
    { year: '2025', date: '8 Agustus 2025', title: 'Shonichi Global Center', desc: 'Tampil Sebagai Global Center di Setlist Pajama Drive', photo: '/about-kimmy/milestone/18-shonichi-global-center.webp', pos: 'center 25%', polaroid: '8 Agustus 2025' },
    { year: '2025', date: '21 November 2025', title: 'Shonichi Kira Kira Girls', desc: 'Tampil Unit Song Gomen Ne Jewel', photo: '/about-kimmy/milestone/19-shonichi-kira-kira.webp', pos: 'center 30%', polaroid: '21 November 2025' },
    { year: '2026', date: '1 Januari 2026', title: 'Naik Member Inti', desc: 'Pada Pengumuman Event MnG Sister Reunion Tanggal 25 Oktober 2025 dimana gen 12 akan di promosikan menjadi member inti', photo: '/about-kimmy/milestone/20-naik-member-inti.webp', pos: 'center 25%', polaroid: '1 Januari 2026', highlight: true, tag: 'Member Inti' },
  ],
};
