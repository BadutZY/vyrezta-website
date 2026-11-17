# VYRÉZTA - Website Fanbase (React + Vite)

Website fanbase VYRÉZTA, terinspirasi gaya Cavallery (tipografi Anton raksasa, teks outline, pita marquee silang,
kartu terang/gelap, kalender, "score sheet" tiket, footer api) dengan palet warna VYRÉZTA.

## Catatan: modal foto, video, dan emoji (halaman Project)

- **Modal foto Project:** semua foto di lima halaman Project (termasuk cover hero) bisa diklik dan dibuka dengan modal `src/components/PhotoModal.jsx` (gaya berawalan `pm-` di `project.css`). Foto tampil 100% (`object-fit: contain`), tidak terpotong, ada tombol kiri/kanan, keyboard (`Esc`, panah), geser jari, dan penghitung. Foto yang `src`-nya kosong tidak bisa dibuka.
- **Video tanpa cover:** komponen `Video` (di `ProjectPinnacle.jsx`, dipakai semua halaman Project dan Feed Me) langsung menampilkan pemutar video. Field `poster` sudah dihapus dari data.
- **Tanpa emoji:** seluruh emoji sudah dibersihkan dari teks website. Gunakan ikon SVG dari `Icons.jsx` bila butuh simbol.
- **Chatbot tanpa emoji:** dikunci di tiga lapis. (1) prompt AI melarang emoji dan emotikon, (2) `shared/emoji.js` membuang emoji dari riwayat yang masuk dan dari jawaban sebelum dikirim ke browser (`server/chat.js`), (3) browser membuang emoji dari kolom tulis, riwayat tersimpan, dan jawaban (`ChatWidget.jsx`). Diuji di `npm run test:chat`.
- **Chatbot, animasi dan notifikasi:** gaya ada di `src/styles/chat.css`. Hover logo memakai `transform` sedangkan animasi idle memakai `translate`/`scale` agar tidak saling memutus. Notifikasi berupa balon chat dengan ekor yang menunjuk ke logo dan lencana "1"; muncul di setiap halaman dibuka/di-refresh, tepat setelah loader selesai (prop `ready` dari `App.jsx`). Tombol X menutupnya sampai refresh berikutnya. Pengguna dengan `prefers-reduced-motion` mendapat versi tanpa animasi.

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

## Halaman Jadwal (Kimmy) + Kalender otomatis dari JKT48 Connect

Menu **Jadwal** di header membuka `#/jadwal`. Kalender di Home dan halaman Jadwal memakai data yang sama.
Detail show: `#/jadwal/<id>` (bisa dibagikan; tombol Back menutup detail).

**Alur data:** browser -> `GET /api/jadwal` (server kita) -> JKT48 Connect (API key hanya di server) -> disimpan.
- Kode server: `server/jkt48.js`. Vercel Function: `api/jadwal.js`. Saat `npm run dev`, `vite.config.js` menyajikan route yang sama.
- Hanya show/event yang **lineup-nya memuat Kimmy** (id 244 / `victoria-kimberly`, lihat `shared/kimmy.js`) yang disimpan & ditampilkan.
  Show tanpa Kimmy hanya dicatat "sudah dicek" agar tidak diminta ulang (hemat kuota).
- **Penyimpanan permanen:** Supabase (jalankan `supabase/schema.sql`, isi `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`).
  Tanpa Supabase, server memakai memori (hilang saat restart); browser tetap menyimpan salinan di localStorage.
- Show yang sudah lewat dibekukan (tidak diubah lagi). Lineup kosong sementara tidak menghapus jadwal yang sudah tersimpan.
- Pengaturan frekuensi & kuota: `CFG` di `server/jkt48.js` atau ENV `SYNC_INTERVAL_MIN` (default 60 menit).
- Semua waktu dihitung dalam WIB (`shared/time.js`).
- Tampilan: `src/components/Schedule.jsx`, `src/styles/schedule.css`, store `src/hooks/schedule.js`.
- Kegiatan komunitas manual tetap di `src/data/calendar.js` dan ikut tampil di kalender yang sama.

### Live Streaming Kimmy otomatis masuk kalender

Begitu Kimmy live di **IDN Live** atau **Showroom**, sesi live itu dicatat sebagai item jadwal (`kind: 'live'`) dan muncul di kalender **Home** dan halaman **Jadwal** pada hari tersebut. Isinya: judul (`Live Streaming IDN` / `Live Streaming Showroom`), keterangan singkat, platform, tautan tonton, dan jumlah penonton tertinggi. **Jam mulai, jam selesai, dan durasi sengaja tidak ditampilkan** (hanya hari dan platform), karena waktunya perkiraan.
- **Alur:** `server/live.js` (`recordLive`, `syncLiveToCalendar`) mengecek `now_live` dari JKT48 Connect, lalu menyimpan sesi live Kimmy ke tabel `kimmy_schedule` yang sama dengan jadwal theater/event (**tidak perlu mengubah skema Supabase**). Otomatis ikut `GET /api/jadwal`.
- **Dua pemicu:** (1) pemuatan kalender (Home/Jadwal) lewat `/api/jadwal`, dicek paling sering tiap `LIVE_CALENDAR_CHECK_SEC` detik (default 120, dibagi ke semua pengunjung); (2) halaman Streaming (`/api/live`). Jadi live tercatat walau tidak ada yang membuka halaman Streaming.
- **Satu catatan per sesi** (`lv-<platform>-<tanggal WIB>-<id live>`); tidak dobel walau dicek berulang. Jam mulai memakai data API bila ada, bila tidak memakai saat live pertama terlihat.
- **Status:** selama masih terlihat live = "Sedang LIVE". Tidak terlihat lagi selama 8 menit (`LIVE_GRACE_MS`) = otomatis "Sudah selesai" dan tetap tersimpan sebagai riwayat.
- **Yang dicatat hanya Kimmy**, terpisah dari `LIVE_MEMBERS` (halaman Streaming). Untuk uji dengan member lain: `LIVE_CALENDAR_MEMBERS=jkt48_daisy`, lalu hapus lagi setelah selesai.
- Tampilan: `src/components/Schedule.jsx` (kartu, detail, legenda warna ungu "Live Streaming"), `src/styles/schedule.css` (bagian paling bawah).
- Tanpa Supabase, catatan live hanya di memori server (hilang saat restart); pakai Supabase agar riwayat live permanen.

ENV: salin `.env.example` -> `.env.local`; di produksi isi di Vercel -> Settings -> Environment Variables.

## Social Media Kimmy otomatis (X, TikTok) dari JKT48 Connect

Section **Social Media** di About Kimmy menampilkan **postingan paling baru** Kimmy di X dan TikTok, tanpa input manual. Instagram tidak dipakai karena akunnya tidak bisa di-embed.

**Alur data:** browser -> `GET /api/sosmed` (server kita) -> JKT48 Connect (API key hanya di server) -> link postingan -> embed resmi.
- Kode server: `server/social.js`. Vercel Function: `api/sosmed.js`. Saat `npm run dev`, `vite.config.js` menyajikan route yang sama.
- Route JKT48 Connect yang dipakai (membaca arsip collector, tidak memicu scraping baru):
  `GET /api/x/tweets` (`include_replies=false`) dan `GET /api/tiktok/posts`, keduanya dengan `member=victoria-kimberly`
  (slug dari `shared/kimmy.js`; bila kosong dicoba `Kimmy_JKT48` untuk X dan `jkt48.kimmy` untuk TikTok).
- Dari tiap platform diambil 25 postingan terbaru, lalu dipilih yang paling baru. Di X, balasan dan repost dibuang.
- **Hemat kuota:** satu putaran = 2 request. Hasil di-cache di server dan CDN selama `SOSMED_CACHE_MIN` menit (default 30); pengunjung di antaranya tidak memakai kuota.
  Bila kuota habis (429) atau key salah (401), data terakhir tetap ditampilkan dan server berhenti memanggil sementara.
- Browser menyimpan salinan terakhir di localStorage (tampil seketika) dan mengecek ulang tiap 10 menit selagi tab terbuka (`src/hooks/social.js`).
- Tampilan: `Social()` di `src/components/AboutKimmy.jsx`, gaya `.ab-soc*` di `src/styles/about.css`.
  Tinggi kartu mengikuti embed: X mengirim tinggi aslinya lewat `postMessage`, TikTok memakai pemutar 9:16.
- **Cadangan manual:** `src/data/kimmySocial.js` hanya dipakai bila data otomatis belum ada (API key belum diatur, kuota habis, atau akun belum punya postingan terarsip).
- ENV (opsional): `SOSMED_CACHE_MIN`, `SOSMED_X_MEMBER`, `SOSMED_TIKTOK_MEMBER` (lihat `.env.example`). Memakai `JKT48CONNECT_API_KEY` yang sama dengan Jadwal.
- Batasan dari JKT48 Connect: collector memeriksa tiap akun sekitar tiap 5 sampai 20 menit (tergantung platform) dan tidak menjamin cakupan 100%, jadi postingan baru bisa muncul di web dengan jeda.

## Statistik profil Streaming (followers, following, room level)

Kartu profil di `#/streaming` mengisi angka otomatis, tanpa input manual. Angka yang tidak tersedia **tidak ditampilkan** (tidak ada lagi tanda "-").

- JKT48 Connect tidak punya route khusus untuk angka ini. Server (`server/live.js`, `loadConnectProfile`) membaca `GET /api/member/:slug`, `GET /api/watch/:room_url_key`, `GET /api/watch/:username/idn`, dan `GET /api/idn_user` (bila user id ditemukan), lalu mencari followers / following / room level di dalam blok `idn` atau `showroom`.
- Urutan sumber: data live saat ini, JKT48 Connect, API publik Showroom, lalu angka terakhir yang pernah terlihat.
- Hemat kuota: 3 request per putaran, dicache `PROFILE_CACHE_MIN` menit (default 30) dan dibagi ke semua pengunjung.
- Pengecekan: respons `/api/live` memuat `profile.sources` (asal tiap angka) dan `profile.errors`.
- ENV baru: `LIVE_MEMBER_SLUG` (slug member, default `desy-natalia`), `PROFILE_CACHE_MIN`.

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


## Halaman Streaming (IDN Live & Showroom)

Menu **Schedule -> Streaming** (`#/streaming`). Susunan halaman: judul, **kartu profil member**, lalu dua kartu platform
(kiri IDN Live, kanan Showroom). Saat live, tombol **Tonton Live** langsung memutar siaran di dalam website.

- **Kartu profil (atas):** foto potret, nama, status siaran, dua panel platform (IDN Live: Followers dan Following; Showroom:
  Followers dan Room Level, keduanya bisa diklik ke profil asli), serta jam WIB dengan detik dan tanggal. Kartu menyala merah
  dan foto berdenyut saat ada siaran. Data profil dikirim `GET /api/live` di field `profile` dan disimpan di localStorage
  browser supaya langsung terisi saat halaman dibuka lagi.
- **Kartu platform offline:** ikon resmi IDN Live dan Showroom (`public/images/icons/idn-live.png`, `showroom.png`), equalizer
  beranimasi, hitung mundur pemeriksaan ulang otomatis, dan tombol **Kunjungi Profil**.
- **Kartu platform online:** thumbnail siaran (dari `image` API, avatar sebagai cadangan, ditampilkan dengan latar blur),
  badge LIVE, jumlah penonton, durasi siaran berjalan, tombol **Tonton Live**, **Buka di platform**, dan **Salin tautan**.
  Bila URL stream belum tersedia, tombol berubah menjadi **Tonton di (platform)** yang membuka halaman aslinya.
- **Data profil:** foto, followers, dan room level Showroom diambil dari API publik Showroom lewat `server/live.js`
  (di-cache 10 menit, tanpa API key). Statistik IDN dibaca dari data `now_live` bila tersedia dan diingat untuk saat offline.
  Bila ada data yang belum bisa diambil, kolomnya menampilkan "-" dan halaman tetap berjalan normal.
- **Mengatur profil:** ubah `DEFAULT_PROFILE` di `shared/live.js` (name, fullName, idnUsername, showroomKey, photo) atau isi ENV
  `LIVE_NAME`, `LIVE_PHOTO`, `LIVE_IDN_USERNAME`, `LIVE_SHOWROOM_KEY`. Foto lokal bisa ditaruh di `public/live/` lalu diisi
  `/live/nama-file.jpg`. Bila `photo` kosong, foto diambil otomatis dari Showroom atau dari avatar terakhir saat live.
  Saat mengganti akun lewat `LIVE_MEMBERS`, ganti juga profilnya agar sesuai.
- **Kenapa cepat:** semua request video lewat proxy HLS milik sendiri (`/api/hls`, `server/hls.js`; Vercel Edge Function
  di `api/hls.js`, middleware di `vite.config.js` saat dev). CDN IDN/Showroom menolak hls.js yang menembak langsung dari
  browser. hls.js disetel mulai-cepat (`liveSyncDurationCount: 2`, `testBandwidth: false`, `startFragPrefetch: true`),
  dimuat saat halaman dibuka, dan URL stream + manifest dihangatkan begitu siaran terdeteksi.
- **Data live:** `server/live.js` -> `GET /api/now_live?group=jkt48`; bila URL stream belum ada (umum untuk IDN) diambil dari
  `/api/watch/:url_key/idn` atau `/api/watch/:room_url_key`. API key tetap di server.
- **Akun yang ditampilkan:** sementara **Daisy** (`DEFAULT_TARGETS` di `shared/live.js`). Ganti lewat `LIVE_MEMBERS`
  (mis. `victoria-kimberly`, `fiony,gracie`, atau `*` = semua) di `.env.local` / Vercel.
- **Hemat kuota:** hasil `now_live` di-cache `LIVE_CACHE_SEC` (default 20 dtk) untuk semua pengunjung; browser memeriksa tiap 30 dtk
  hanya saat halaman terbuka.
- **File terkait:** `src/components/Streaming.jsx`, `src/styles/streaming.css` (kelas `stm-` kartu profil, `stc-` kartu platform,
  `stp-` pemutar), `src/hooks/live.js`, `server/live.js`, `shared/live.js`.


---

## News (Schedule → News)

Menu **Schedule** sekarang punya tiga halaman: Schedule, Streaming, **News**.

| Route | Isi |
| --- | --- |
| `#/news` | Daftar berita: berita utama, filter kategori, pencarian, "Muat berita lainnya" |
| `#/news/<id>` | Detail berita: sampul (bisa diperbesar), isi lengkap, bagikan, berita lain, sebelumnya/berikutnya |

**Alur data** (API key JKT48 Connect tetap hanya di server, memakai `JKT48CONNECT_API_KEY` yang sama dengan Jadwal):

```
browser -> GET /api/news?page=1&perpage=12   -> server/news.js -> api.jkt48connect.app/api/news
browser -> GET /api/news?id=<id>             -> server/news.js -> api.jkt48connect.app/api/news/<id>
browser -> GET /api/media?url=<gambar>       -> server/media.js -> jkt48.com (gambar berita)
```

- `server/news.js` menormalisasi respons (nama field dibaca toleran: `label/category`, `thumbnail/image`, `date/published_at`, dst.)
  dan meng-cache di memori (daftar 5 menit, detail 1 jam). Bila API gagal / kuota habis, cache lama tetap dipakai.
- `server/media.js` meneruskan gambar jkt48.com (yang menolak hotlink). Hanya https + host `jkt48.com` / `jkt48connect.app`,
  redirect diperiksa ulang, SVG ditolak, maks 8 MB.
- `src/hooks/sanitize.js` membersihkan HTML isi berita (allowlist; script, style inline, event handler dibuang).
- Jika tampilan kosong / field tidak terbaca, cek bentuk respons asli `GET /api/news` lalu sesuaikan daftar nama field di
  `normalize()` pada `server/news.js`.
- Berkas baru: `api/news.js`, `api/media.js`, `server/news.js`, `server/media.js`, `shared/news.js`, `src/hooks/news.js`,
  `src/hooks/sanitize.js`, `src/components/News.jsx`, `src/components/NewsDetail.jsx`, `src/styles/news.css`.

## Pita teks berjalan (marquee)

Teks pita ada di data tiap halaman, di export `marquees` (Home: `src/data/content.js`, About Kimmy: `marquees` di dalam objek `kimmy`).
Setiap slot (`first`, `second`, dst.) dipasang di posisi tertentu dan isinya harus sesuai dengan section di sekitarnya, jangan menyalin teks dari halaman lain.
Setelah mengubah teks, jalankan `npm run check:marquee` untuk memastikan format valid dan tidak ada teks ganda dalam satu halaman.

---

## Chatbot AI (Gemini)

Widget di pojok kanan bawah (logo VYRÉZTA). Hanya menjawab seputar **Kimmy, VYRÉZTA, dan isi website**; pertanyaan teknis (API, framework, bahasa pemrograman, model AI, dsb.) dan di luar topik ditolak dengan jawaban baku.

| File | Fungsi |
| --- | --- |
| `src/components/ChatWidget.jsx`, `src/styles/chat.css` | UI widget (launcher logo, panel, animasi) |
| `api/chat.js` | Vercel Function `POST /api/chat` |
| `server/chat.js` | Filter, rate limit, panggilan Gemini, aturan anti-halusinasi |
| `server/knowledge.js` | Knowledge dibangun otomatis dari `src/data/*.js` |
| `scripts/test-chat.mjs` | Pengujian (`npm run test:chat`) |

**Setup**
1. Lokal: isi `GEMINI_API_KEY` di `.env` (tanpa awalan `VITE_`), lalu `npm run dev`.
2. Vercel: Project → Settings → Environment Variables → tambah `GEMINI_API_KEY` → Redeploy.
3. Opsional: `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `GEMINI_FALLBACK_MODELS`, `GEMINI_THINKING_LEVEL`, `CHAT_RATE_PER_MIN`, `CHAT_RATE_PER_HOUR`.

**Mengubah isi pengetahuan**: edit file di `src/data/` (teks, harga, tanggal); chatbot ikut berubah otomatis. Halaman baru: tambahkan ke `PAGES` di `server/knowledge.js`.

**Pengujian**: `npm run test:chat` (offline) dan `npm run test:chat -- --live` (Gemini sungguhan, menampilkan jawaban 20 pertanyaan uji).

**Keamanan**: key hanya ada di server (tidak dikirim ke browser). Jika key pernah dibagikan di chat/tempat publik, buat key baru di Google AI Studio dan hapus yang lama.
