# VYRÉZTA - Website Fanbase (React + Vite)

Website fanbase VYRÉZTA, terinspirasi gaya Cavallery (tipografi Anton raksasa, teks outline, pita marquee silang,
kartu terang/gelap, kalender, "score sheet" tiket, footer api) dengan palet warna VYRÉZTA.

## Catatan: modal foto, video, dan emoji (halaman Project)

- **Modal foto Project:** semua foto di lima halaman Project (termasuk cover hero) bisa diklik dan dibuka dengan modal `src/components/PhotoModal.jsx` (gaya berawalan `pm-` di `project.css`). Foto tampil 100% (`object-fit: contain`), tidak terpotong, ada tombol kiri/kanan, keyboard (`Esc`, panah), geser jari, dan penghitung. Foto yang `src`-nya kosong tidak bisa dibuka.
- **Video tanpa cover:** komponen `Video` (di `ProjectPinnacle.jsx`, dipakai semua halaman Project dan Feed Me) langsung menampilkan pemutar video. Field `poster` sudah dihapus dari data.
- **Tanpa emoji:** seluruh emoji sudah dibersihkan dari teks website. Gunakan ikon SVG dari `Icons.jsx` bila butuh simbol.

## Menjalankan
```bash
npm install
npm run dev      # development
npm run build    # hasil di folder dist/
```
Butuh Node 18+. Font Anton, Caveat, dan Plus Jakarta Sans dimuat dari Google Fonts (perlu internet).

## Struktur halaman
Website memakai router hash sederhana (tanpa library tambahan), jadi aman dibuka dari hosting statis apa pun.

| Halaman | Alamat | Isi |
|---|---|---|
| Home | `#/` | Seluruh isi website lama (hero, info, jelajahi, jadwal, tiket, berita, video) |
| About Kimmy | `#/about/kimmy` | Profil, introduction, hashtag, video debut, journey, jejak panggung, latest updates, featured videos, milestone |
| #P1nn4clePursuit | `#/project/pinnacle` | Hero + cover, arti, filosofi (jalur langkah), berjalan bersama, jejak dalam perjalanan (video), project lainnya |
| #SaishoNoRamune | `#/project/saisho` | Hero + cover (botol Ramune), arti, filosofi (jalur langkah), momen pertama (3 foto), penutup, project lainnya |
| #Vishalarasa | `#/project/vishalarasa` | Hero + cover, arti (Vishala + Rasa, aksara Devanagari), filosofi, momen pertama (galeri 6 foto), video dokumentasi, penutup |
| #Aurora100kmAway | `#/project/aurora` | Hero + cover, cerita (+ rumus km), perjalanan 100 kilometer (8 titik, jalur menyala saat scroll + odometer), dokumentasi (11 foto), 2 video, penutup |
| #NaluraXVI | `#/project/nalura` | Halaman spesial Seitansai dengan tema senja (oranye): hero (cover kiri), tentang project, dokumentasi (4), Kimmy's Moment (4), VYRÉZTA Family (2), video, penutup |
| About VYRÉZTA | `#/about/vyrezta` | Hero, cerita nama, arti logo, nilai, siapa yang bisa bergabung, sistem keanggotaan, cara menjadi anggota, struktur organisasi, project, galeri, community guidelines |
| Merchandise · Kimmy Birthday T-Shirt | `#/merchandise/birthday-t-shirt` | Hero emas + 3 foto kartu (lightbox), Product Details (harga hitung naik, pilih ukuran, 4 fitur, bonus card, tombol order), Size Chart (lightbox), galeri 8 foto (lightbox), penutup + daftar merchandise lainnya |
| Merchandise · Stay Alive | `#/merchandise/stay-alive` | Hero “Stay Alive” (lingkaran napas + garis detak jantung), makna 4 kata (Still. Breathing. Strong. Stay Alive.), preview 3 merchandise (lightbox), informasi penting, galeri 7 foto (lightbox), penutup + daftar merchandise lainnya |
| Merchandise · Feed Me | `#/merchandise/feed-me` | Hero “Feed Me”, makna, preview 4 merchandise (lightbox), informasi penting, galeri 8 foto (lightbox), video behind the scenes, penutup + daftar merchandise lainnya |
| Gallery | `#/gallery` | Hero kolase foto, filter album (Semua, Project, Panggung, Komunitas, Kegiatan), galeri mozaik, modal foto dengan tombol kiri/kanan, ajakan kirim foto |

## Header
Menu header: **Home**, **About** (dropdown), **Project** (dropdown 5 halaman: #P1nn4clePursuit, #SaishoNoRamune, #Vishalarasa, #Aurora100kmAway, #NaluraXVI), **Gallery**, dan **Merchandise** (dropdown 3 halaman: Feed Me, Stay Alive, Birthday T-Shirt; semuanya aktif).
Daftar menu ada di `navItems` pada `src/data/content.js`. Menu baru: tambahkan route di `ROUTE_PATH` dan `getRoute()` (`src/hooks/hooks.js`), pasang komponennya di `src/App.jsx`, lalu isi `to` pada item menu. Item dengan `soon: true` tampil sebagai "Segera".

## Mengganti konten
- Home: semua teks, tanggal acara, berita, video, dan tautan sosmed ada di **`src/data/content.js`**.
- About Kimmy: semua data ada di **`src/data/kimmy.js`**. Isi saat ini hanya contoh (placeholder), silakan ganti dengan data asli.
  - Foto: taruh file di `public/images/kimmy/` lalu isi path-nya, contoh `'/images/kimmy/profil.jpg'`. Kosongkan untuk memakai ilustrasi bawaan.
  - Video: isi `youtubeId` (bagian setelah `v=` pada link YouTube) agar video bisa diputar.
  - Milestone: tambah atau hapus item pada `milestones`. Garis jalur, nomor, dan posisi kartu kiri/kanan dibuat otomatis.
  - Kartu berwarna khusus di milestone: beri `highlight: true` dan `tag`.
- Foto hero Home: isi `site.heroImages`. Video teaser: isi `site.momentsVideo`.

- About VYRÉZTA: semua teks dan data ada di **`src/data/vyrezta.js`** (diadaptasi dari 3 file MD referensi).
  - Struktur organisasi: edit pohon `org.tree` (bersarang: `role`, `name`, `children`). Dirender dengan library `react-organizational-chart`. Isi saat ini hanya contoh.
  - Galeri: taruh foto di `public/images/vyrezta/` lalu isi `gallery.photos[].src`. Kosong = ilustrasi bawaan.
  - Project: ubah `projects.list` (nama hashtag, deskripsi, ikon).
  - Nama project (#P1nn4clePursuit dst.), cerita nama, dan arti logo masih mengikuti teks MD referensi; sesuaikan dengan versi VYRÉZTA.

## Palet
`#A80000` `#E50914` `#C7372F` `#E8B894` `#F9EAD6` `#F7F7F7` `#E0E0E0` `#B3B3B3` `#6B6B6B`
Warna gelap `--ink #1C0807` diturunkan dari #A80000 agar section gelap serasi. Token ada di `src/styles/tokens.css`.

## Fitur
Loader, navbar dengan dropdown + drawer mobile (accordion), mode terang/gelap (tersimpan), hero slider + parallax, marquee,
carousel drag, modal sudut, momen parallax, timeline, kalender interaktif, form tiket (tersimpan di localStorage),
berita interaktif, carousel video, progress scroll, dan mendukung `prefers-reduced-motion`.
Halaman About Kimmy: tombol follow, pemutar perkenalan (opsional audio), hitung angka statistik, kartu setlist bergaya mading,
carousel video, milestone dengan garis jalur yang tergambar mengikuti scroll, dan lightbox polaroid.

## Halaman Project (#P1nn4clePursuit)
- Semua teks ada di **`src/data/pinnacle.js`**; komponen di `src/components/ProjectPinnacle.jsx`; gaya di `src/styles/project.css` (kelas diawali `pp-`).
- Cover: taruh gambar di `public/images/pinnacle/` lalu isi `hero.cover` (kosong = ilustrasi bawaan).
- Video dokumentasi: isi `traces.youtubeId` atau `traces.src` (kosong = placeholder "Segera hadir").
- Menambah halaman project berikutnya: buat data + komponen seperti Pinnacle, daftarkan route di `ROUTE_PATH`/`getRoute()` (`hooks.js`), pasang di `App.jsx`, lalu ganti `soon: true` pada item menu di `navItems` (`content.js`) menjadi `to: 'nama-route'`.

### #SaishoNoRamune
Teks ada di `src/data/saisho.js`, komponen `src/components/ProjectSaisho.jsx` (memakai ulang bagian dari ProjectPinnacle), gaya tambahan berawalan `sr-` di `project.css`. Cover: `hero.cover`; foto: `moments.photos[].src` (folder `public/images/saisho/`).

### #Vishalarasa
Teks ada di `src/data/vishalarasa.js`, komponen `src/components/ProjectVishalarasa.jsx`, gaya tambahan berawalan `vh-` di `project.css`. Cover: `hero.cover`; 6 foto: `moments.photos[].src`; video: `video.youtubeId` atau `video.src` (folder `public/images/vishalarasa/`). Font Noto Sans Devanagari dimuat dari Google Fonts untuk aksara pada bagian Arti.

### #Aurora100kmAway
Teks dan daftar titik kilometer ada di `src/data/aurora.js` (`journey.stops`: tambah/ubah km, judul, teks, show), komponen `src/components/ProjectAurora.jsx`, gaya berawalan `au-` di `project.css`. Cover: `hero.cover`; 11 foto: `gallery.photos[].src`; 2 video: `videos.items[]` (`youtubeId` atau `src`). Folder aset: `public/images/aurora/`.

### #NaluraXVI (tema senja)
Teks ada di `src/data/nalura.js`, komponen `src/components/ProjectNalura.jsx`, gaya berawalan `nx-` di `project.css`. Halaman ini sengaja memakai palet oranye senja: seluruh token warna ditimpa pada kelas `.nx` (blok "tema senja" di `project.css`, ada varian terang & gelap), jadi header, footer, dan halaman lain tidak terpengaruh. Untuk mengganti warna, ubah variabel di blok `.nx { ... }`. Cover: `hero.cover`; foto: `docs`, `moment`, `family` (`photos[].src`); video: `video.youtubeId`/`video.src`. Folder aset: `public/images/nalura/`.

### Merchandise · Stay Alive (tema abu-biru)
Teks ada di `src/data/stayalive.js`, komponen `src/components/StayAlive.jsx` (memakai ulang `Head`, `Lightbox`, `Rich` dari `MerchFeedMe.jsx`), gaya di `src/styles/stayalive.css` (kelas berawalan `sa-`, melengkapi `fm-` di `merch.css`). Palet diambil dari desain Figma (`stay-alive.pdf`): latar krem `#F4F1EF`, judul slate `#4B5563`→`#8A91A0`, aksen biru `#3970EB`, strip lavender `#A9ABC8`. Token warna ditimpa pada `.fm.sa` (varian terang & gelap) sehingga header, footer, dan halaman lain tidak berubah. Foto ada di `public/images/stayalive/` (`tshirt/keychain/lanyard.jpg` = tile, `*-full.jpg` = desain utuh untuk lightbox, `gallery-1..7.jpg`). Animasi khas: judul bergradasi muncul per huruf, lingkaran "napas" di belakang judul, garis detak jantung, petunjuk "Tarik napas / Hembuskan", kelopak jatuh, kartu kata dengan sorotan mengikuti kursor, dan kartu inti "Stay Alive." yang berdenyut. Semua animasi dimatikan saat `prefers-reduced-motion`.

### Merchandise · Kimmy Birthday T-Shirt (tema terang & gelap)
Teks, harga, ukuran, dan foto ada di `src/data/birthday.js`; komponen `src/components/MerchBirthday.jsx`; gaya `src/styles/birthday.css` (kelas berawalan `bd-`, melengkapi `fm-`). Halaman ini kini mengikuti tombol tema website. **Gelap** = desain Figma (`bdts.pdf`): latar `#1E1E1E`–`#2A2A2A`, kartu `#323232`, emas `#D4B896`/`#CCB08E`. **Terang** = champagne-ivory: latar `#F7F2EA`/`#F1E9DB`/`#FAF5EC`, kartu `#FFFDF9`, emas perunggu `#9A7547`/`#8F6B3C`/`#7A5A32`, judul espresso `#2B2018`, teks `#3B3128` (semua pasangan teks lolos kontras WCAG AA). Seluruh warna dikumpulkan sebagai token `--bd-*` di dua blok teratas `birthday.css` (`.fm.bd` = terang, `[data-theme='dark'] .fm.bd` = gelap); ubah warna cukup di sana.
- **Status pre-order & link order:** di `order` (`birthday.js`): `open: true/false` mengatur label pill hero dan tombol order; `url` diisi link Tokopedia (kosong = tombol menampilkan pesan "segera ditambahkan"). Teks "Pre-Order s/d 24 Februari 2026" ada di `order.deadline`.
- **Harga & ukuran:** `details.prices` (angka rupiah) dan `details.sizes`; memilih ukuran menampilkan rentang harganya (3XL–4XL otomatis memakai harga kedua).
- **Foto:** `public/images/birthday/` (`hero-1..3.jpg`, `gallery-1..8.jpg`, `size-chart.jpg`).
- **Animasi:** judul naik per kata dengan kilau emas, 3 kartu foto mengambang + kilau saat hover, konfeti emas jatuh, harga hitung naik, chip ukuran muncul bertahap, kartu bonus berkilau. Dimatikan saat `prefers-reduced-motion`.

## Halaman Gallery
- Semua teks dan daftar foto ada di **`src/data/gallery.js`**; komponen di `src/components/Gallery.jsx`; gaya di `src/styles/gallery.css` (kelas berawalan `glr-`).
- **Mengganti foto:** taruh file di `public/images/gallery/`, lalu isi `src` pada item di `photos`, contoh `src: '/images/gallery/aurora-01.jpg'`. `src` kosong = ilustrasi bawaan (nomor + lambang VYRÉZTA).
- **Menambah / menghapus foto:** tambah atau hapus item di `photos`. Jumlah foto, hitungan di tombol filter, dan tata letak mozaik dibuat otomatis (pola ukuran diulang tiap 14 foto, jadi susunan tetap rapat untuk filter apa pun).
- **Album / filter:** daftar tombol ada di `albums`; isi `album` pada tiap foto dengan `id` album yang sesuai. Tambah album baru cukup dengan menambah satu item di `albums`.
- **Kolase hero:** `hero.featured` berisi 3 `id` foto yang tampil di kolase paling atas.
- **Modal foto:** klik foto untuk membuka. Tombol panah kiri/kanan, tombol keyboard (`←` `→` `Home` `End` `Esc`), geser jari di ponsel, strip thumbnail, penghitung, dan animasi terbang dari/ke foto kecil. Klik area gelap untuk menutup. Rasio foto asli dibaca otomatis; `ratio` pada data hanya dipakai untuk ilustrasi bawaan dan ukuran awal.
- Animasi menghormati `prefers-reduced-motion`. Menu "Gallery" ada di `navItems` (`src/data/content.js`) dan route-nya `gallery` di `src/hooks/hooks.js`.

## Merchandise
Menu **Merchandise** punya 3 item dropdown. Saat ini **Feed Me**, **Stay Alive**, dan **Birthday T-Shirt** sudah aktif (`soon: true` di `navItems`, `src/data/content.js`).

### Feed Me (tema krem–cokelat)
- Semua teks, daftar produk, foto galeri, dan video ada di **`src/data/feedme.js`**; komponen `src/components/MerchFeedMe.jsx`; gaya `src/styles/merch.css` (kelas berawalan `fm-`).
- Tema warna mengikuti desain Figma (`feedme.pdf`): latar krem `#F4F1EF` / `#EDE7E3` / `#F9F6F4`, kartu `#FCFBFB`, judul cokelat `#9A7552`, teks `#5D4A3A`. Token warna ditimpa pada kelas `.fm` (blok paling atas `merch.css`, ada varian terang & gelap), jadi header, footer, dan halaman lain tidak terpengaruh. Font judul **Playfair Display** (dimuat dari Google Fonts di `index.html`).
- Gambar (hasil ekstrak dari PDF) ada di `public/images/feedme/`: `tote.jpg`, `tshirt.jpg`, `lanyard.jpg`, `keychain.jpg`, `gallery-1..8.jpg`. Ganti file dengan nama yang sama (atau ubah path di `feedme.js`) untuk memakai gambar beresolusi lebih tinggi.
- **Video:** isi `video.youtubeId` atau `video.src` di `feedme.js`. Selama kosong, tombol play tampil nonaktif dengan label "Segera hadir".
- Menambah/menghapus foto galeri: edit daftar `gallery.photos`; tata letak 3 kolom menyesuaikan otomatis. Klik foto/produk membuka lightbox (panah kiri/kanan, `Esc`, geser jari di ponsel).
- Teks pada paragraf Informasi mendukung penanda `**tebal**` dan `__warna aksen__`.
- Menambah halaman merchandise berikutnya: ikuti pola Feed Me / Stay Alive / Birthday T-Shirt, daftarkan route di `ROUTE_PATH`/`getRoute()` (`hooks.js`) dan `App.jsx`, lalu ganti `soon: true` pada item menu menjadi `to: 'nama-route'`.
