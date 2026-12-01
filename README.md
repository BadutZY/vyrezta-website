<div align="center">

<img src="public/images/logo-vyrezta.png" height="120" alt="Logo VYRÉZTA">

# VYRÉZTA

**Proyek Simulasi Desain VYRÉZTA (BUKAN website resmi) - untuk portofolio pribadi**

> **Disclaimer:** Website ini bukan platform resmi, tidak dikelola oleh, dan tidak berafiliasi dengan pihak official fanbase VYRÉZTA yang asli. Murni proyek simulasi/eksplorasi desain untuk portofolio pribadi. UI/UX terinspirasi dari dan digunakan dengan izin terbatas dari Tim IT Cavallery. **Dilarang dipublikasikan ke publik atau dikomersialkan** (hanya untuk lamaran kerja/pratinjau tertutup ke perekrut). Dilarang memakai aset, data, API, atau source code milik Cavallery.

[![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen?style=for-the-badge)]()
[![Platform](https://img.shields.io/badge/Platform-Web-0078D6?style=for-the-badge)]()
[![Type](https://img.shields.io/badge/Type-Fanbase%20Website-A80000?style=for-the-badge)]()
[![Frontend](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=white)]()
[![Build](https://img.shields.io/badge/Build-Vite%206-646CFF?style=for-the-badge&logo=vite&logoColor=white)]()
[![Database](https://img.shields.io/badge/Database-Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)]()
[![Hosting](https://img.shields.io/badge/Hosting-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)]()

[Tentang](#tentang) &nbsp;|&nbsp; [Fitur](#fitur-utama) &nbsp;|&nbsp; [Memulai](#memulai) &nbsp;|&nbsp; [Integrasi Backend](#integrasi-backend)

</div>

---

## Daftar Isi

- [Tentang](#tentang)
- [Memulai](#memulai)
- [Skrip yang Tersedia](#skrip-yang-tersedia)
- [Variabel Lingkungan](#variabel-lingkungan)
- [Struktur Proyek](#struktur-proyek)
- [Halaman Situs](#halaman-situs)
- [Fitur Utama](#fitur-utama)
- [Integrasi Backend](#integrasi-backend)
- [Mengganti Konten](#mengganti-konten)
- [Menambah Halaman Baru](#menambah-halaman-baru)
- [Teknologi](#teknologi)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Kontak](#kontak)
- [Lisensi](#lisensi)

---

## Tentang

Proyek ini adalah simulasi website fanbase untuk Victoria Kimberly (Kimmy) dari JKT48 (bukan fanbase resmi). Website ini menjadi pusat informasi komunitas: profil Kimmy, perjalanan project fanbase, merchandise, galeri, jadwal show, siaran langsung, dan berita resmi JKT48.

Tampilan terinspirasi gaya Cavallery (tipografi Anton raksasa, teks outline, pita marquee silang, kartu terang dan gelap) dengan palet warna VYRÉZTA. Website berjalan sebagai aplikasi satu halaman dengan router History API (URL bersih tanpa tanda #), sehingga hosting perlu mengembalikan index.html untuk semua alamat halaman (sudah diatur lewat rewrites di vercel.json). Data dinamis (jadwal, media sosial, live, berita, replay, chatbot) dilayani oleh fungsi server yang menyimpan semua API key, sehingga tidak ada kunci rahasia yang sampai ke browser.

---

## Memulai

### Prasyarat

- Node.js v18 atau lebih baru
- pnpm (direkomendasikan, dipakai Vercel) atau npm

### Instalasi

```bash
# Kloning repositori
git clone <repository-url>
cd vyrezta-website

# Pasang dependensi
pnpm install      # atau: npm install
```

### Menyiapkan Environment

```bash
cp .env.example .env.local
```

Isi nilai yang dibutuhkan (lihat [Variabel Lingkungan](#variabel-lingkungan)). Tanpa key, website tetap berjalan, hanya fitur dinamis yang bersangkutan yang menampilkan data cadangan atau pesan kosong.

### Menjalankan Server Pengembangan

```bash
pnpm dev
```

Website tersedia di [http://localhost:5173](http://localhost:5173). Semua route `/api/*` ikut disajikan oleh `vite.config.js` memakai kode server yang sama dengan produksi, jadi tidak perlu menjalankan Vercel CLI.

### Build Produksi

```bash
pnpm build
pnpm preview   # pratinjau hasil build secara lokal
```

Font Anton, Caveat, Playfair Display, Plus Jakarta Sans, dan Noto Sans Devanagari dimuat dari Google Fonts, sehingga perlu koneksi internet.

---

## Skrip yang Tersedia

| Skrip | Deskripsi |
|---|---|
| `pnpm dev` | Menjalankan server pengembangan Vite beserta semua route `/api/*` |
| `pnpm build` | Membangun website untuk produksi ke folder `dist/` |
| `pnpm preview` | Menyajikan hasil build secara lokal |
| `pnpm check:marquee` | Memeriksa format teks pita marquee dan mendeteksi teks ganda dalam satu halaman |
| `pnpm test:chat` | Menguji chatbot secara offline. Tambahkan `-- --live` untuk memakai Gemini sungguhan |

---

## Variabel Lingkungan

Salin `.env.example` menjadi `.env.local` untuk lokal. Di produksi, isi lewat Vercel: Project, Settings, Environment Variables. Jangan pernah memakai awalan `VITE_` untuk rahasia, karena nilainya akan masuk ke bundle browser.

| Variabel | Wajib | Fungsi |
|---|---|---|
| `JKT48CONNECT_API_KEY` | Ya | Key JKT48 Connect untuk jadwal, media sosial, live, dan berita. Boleh lebih dari satu, dipisah koma |
| `JKT48CONNECT_API_KEY_2` sampai `_10` | Tidak | Key cadangan. Bila kuota satu key habis (429) atau ditolak (401), server otomatis memakai key berikutnya |
| `SUPABASE_URL` | Disarankan | URL proyek Supabase untuk penyimpanan jadwal permanen |
| `SUPABASE_SERVICE_ROLE_KEY` | Disarankan | Key server Supabase (tidak pernah dikirim ke browser) |
| `YOUTUBE_API_KEY` | Disarankan | YouTube Data API v3 untuk Featured Videos dan Replay Live |
| `GEMINI_API_KEY` | Disarankan | Key Google Gemini untuk chatbot |

Beberapa API key JKT48 Connect (rotasi otomatis): isi `JKT48CONNECT_API_KEY` dengan satu key, lalu tambahkan `JKT48CONNECT_API_KEY_2`, `_3`, dan seterusnya (di Vercel, satu key per variabel tanpa koma). Alternatifnya, taruh semuanya di satu variabel dipisah koma: `JKT48CONNECT_API_KEY=jkc_key1,jkc_key2,jkc_key3`. Key yang formatnya salah atau dobel diabaikan. Jumlah key yang terbaca bisa dicek di `meta.keys` pada respons `/api/jadwal`.

Variabel opsional:

| Variabel | Default | Fungsi |
|---|---|---|
| `SYNC_INTERVAL_MIN` | 60 | Jeda sinkronisasi jadwal (menit) |
| `SOSMED_CACHE_MIN` | 30 | Cache postingan X dan TikTok (menit) |
| `LIVE_CACHE_SEC` | 20 | Cache status live (detik) |
| `LIVE_CALENDAR_CHECK_SEC` | 120 | Jeda pencatatan live ke kalender (detik) |
| `LIVE_MEMBERS` | Kimmy | Akun yang dipantau di halaman Streaming (`*` = semua member) |
| `LIVE_CALENDAR_MEMBERS` | Kimmy | Akun yang dicatat ke kalender, untuk uji dengan member lain |
| `LIVE_NAME`, `LIVE_PHOTO`, `LIVE_IDN_USERNAME`, `LIVE_SHOWROOM_KEY`, `LIVE_MEMBER_SLUG` | - | Menimpa profil kartu atas halaman Streaming |
| `PROFILE_CACHE_MIN` | 30 | Cache statistik profil Streaming (menit) |
| `REPLAY_CACHE_MIN` | 10 | Cache replay YouTube (menit) |
| `REPLAY_IDN_PLAYLIST`, `REPLAY_SHOWROOM_PLAYLIST` | Bawaan | ID atau link playlist replay |
| `YOUTUBE_CACHE_MIN` | 360 | Cache metadata Featured Videos (menit) |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `GEMINI_THINKING_LEVEL` | Bawaan | Pengaturan model chatbot |
| `CHAT_RATE_PER_MIN`, `CHAT_RATE_PER_HOUR` | 10 / 80 | Batas permintaan chatbot per IP |

---

## Struktur Proyek

```
vyrezta-website/
├── api/                          # Vercel Functions (pembungkus tipis, logika ada di server/)
│   ├── jadwal.js  sosmed.js  live.js  replay.js
│   ├── youtube.js  news.js  media.js  chat.js
│   └── hls.js                    # Edge Function (proxy video)
│
├── server/                       # Seluruh logika backend (dipakai Vercel dan dev server)
│   ├── apiKeys.js                # Rotasi beberapa API key JKT48 Connect
│   ├── jkt48.js                  # Sinkronisasi jadwal + Supabase
│   ├── social.js                 # Postingan terbaru X dan TikTok
│   ├── live.js                   # Status live IDN dan Showroom, profil, kalender live
│   ├── replay.js  youtube.js     # Replay dan metadata video YouTube
│   ├── news.js  media.js         # Berita JKT48 dan proxy gambar
│   ├── hls.js                    # Proxy HLS untuk pemutar
│   ├── chat.js  knowledge.js     # Chatbot Gemini dan basis pengetahuannya
│
├── shared/                       # Kode yang dipakai bersama server dan browser
│   ├── kimmy.js  live.js  news.js  time.js  emoji.js
│
├── src/
│   ├── main.jsx  App.jsx         # Entry point, router, transisi halaman
│   ├── common/                   # Dipakai semua halaman
│   │   ├── components/           # Chrome (navbar, loader), Common, Icons, Logo, PhotoModal
│   │   ├── chat/                 # ChatWidget.jsx + chat.css
│   │   ├── hooks/                # hooks.js (router History API, hook umum), youtube.js
│   │   ├── data/                 # content.js (menu header, teks Home, footer)
│   │   └── styles/               # tokens.css (tema), layout.css, photo-modal.css
│   └── pages/                    # Satu folder per tab header, isinya satu folder per halaman
│       ├── home/                 # Hero, Sections, Sections2 + css/ dan data/
│       ├── about/
│       │   ├── kimmy/            # AboutKimmy.jsx + css/ data/ js/
│       │   └── vyrezta/          # AboutVyrezta.jsx + css/ data/
│       ├── project/
│       │   ├── pinnacle/  saisho/  vishalarasa/  aurora/  nalura/   # jsx utama + css/ data/
│       ├── gallery/              # Gallery.jsx + css/ data/
│       ├── merchandise/
│       │   ├── feed-me/  stay-alive/  birthday/                      # jsx utama + css/ data/
│       ├── schedule/
│       │   ├── schedule/         # Schedule.jsx + css/ data/ js/
│       │   ├── streaming/        # Streaming.jsx + css/ js/
│       │   └── news/             # News.jsx + css/ js/ pages/ (NewsDetail.jsx)
│       └── join/                 # Join.jsx + css/ data/ (halaman Gabung)
│
│       Pola tiap folder halaman: kode utama (.jsx) di luar; css/, data/, js/ (hook), pages/ (sub-halaman) dibuat bila ada isinya.
│
├── public/
│   ├── images/                   # Logo, ikon, foto gallery dan merchandise
│   ├── project/                  # Foto dan video halaman Project
│   ├── home/  about-kimmy/       # Aset Home dan About Kimmy
│   └── audio/                    # Audio perkenalan Kimmy
│
├── supabase/schema.sql           # Skema tabel jadwal (jalankan sekali)
├── scripts/                      # check-marquee.mjs, test-chat.mjs
├── vite.config.js                # Plugin Vite yang menyajikan /api/* saat dev
├── vercel.json                   # Konfigurasi build, cache, durasi fungsi
├── OPTIMASI-MOBILE.md            # Catatan optimasi performa mobile
├── CLAUDE.md                     # Panduan kerja untuk Claude Code
└── package.json
```

---

## Halaman Situs

Website memakai router History API sederhana tanpa library tambahan. Alamat bersih, contoh `/about/kimmy`, tanpa tanda #. Tautan lama berformat `#/about/kimmy` otomatis dialihkan ke alamat baru.

| Halaman | Alamat | Isi |
|---|---|---|
| Home | `/` | Hero, informasi terkini, jelajahi, perjalanan, kalender, video |
| About Kimmy | `/about/kimmy` | Profil, perkenalan, journey, jejak panggung, social media, milestone |
| About VYRÉZTA | `/about/vyrezta` | Cerita nama, arti logo, nilai, keanggotaan, struktur organisasi, guidelines |
| Project | `/project/<nama>` | Lima halaman: Pinnacle, Saisho, Vishalarasa, Aurora, Nalura |
| Gallery | `/gallery` | Kolase hero, filter album, galeri mozaik, modal foto |
| Merchandise | `/merchandise/<nama>` | Tiga halaman: Feed Me, Stay Alive, Birthday T-Shirt |
| Schedule | `/jadwal` dan `/jadwal/<id>` | Kalender show, event, dan live Kimmy, plus detail |
| Streaming | `/streaming` | Kartu profil, pemutar live IDN dan Showroom, replay |
| News | `/news` dan `/news/<id>` | Berita resmi JKT48 dengan filter, pencarian, dan detail |
| Gabung | `/gabung` | Update VYRÉZTA Family dan tombol bergabung |

---

## Fitur Utama

| Fitur | Deskripsi |
|---|---|
| Aplikasi Satu Halaman | Router History API dengan transisi antar halaman dan scroll ke section |
| Mode Terang dan Gelap | Tema tersimpan di browser, semua halaman mengikuti token warna |
| Jadwal Otomatis | Show dan event yang memuat Kimmy diambil dari JKT48 Connect dan disimpan permanen di Supabase |
| Live Streaming | Siaran IDN Live dan Showroom diputar langsung di website lewat proxy HLS sendiri |
| Live Masuk Kalender | Sesi live Kimmy otomatis tercatat di kalender pada hari yang sama |
| Social Media Otomatis | Postingan terbaru Kimmy di X dan TikTok ditampilkan dengan embed resmi |
| Berita JKT48 | Daftar dan detail berita dengan HTML yang dibersihkan dan gambar lewat proxy |
| Replay Live | Video terbaru dari playlist YouTube JKT48 Live |
| Chatbot AI | Asisten Gemini yang hanya menjawab seputar Kimmy, VYRÉZTA, dan isi website |
| Modal Foto | Tampilan penuh dengan panah, keyboard, geser jari, dan penghitung |
| Halaman Bertema | Setiap project dan merchandise punya palet dan animasi sendiri |
| Responsif dan Ringan | Dioptimalkan untuk HP spek rendah dan menghormati `prefers-reduced-motion` |

---

## Integrasi Backend

Alur umum: browser memanggil `/api/*` milik sendiri, server memanggil layanan luar memakai key dari ENV, lalu hasilnya di-cache dan dibagi ke semua pengunjung untuk menghemat kuota.

| Endpoint | Sumber | Fungsi |
|---|---|---|
| `GET /api/jadwal` | JKT48 Connect, Supabase | Jadwal show, event, dan live Kimmy |
| `GET /api/sosmed` | JKT48 Connect | Postingan terbaru Kimmy di X dan TikTok |
| `GET /api/live` | JKT48 Connect, Showroom | Status live, profil, dan statistik |
| `GET /api/replay` | YouTube Data API | Replay terbaru IDN dan Showroom |
| `GET /api/youtube` | YouTube Data API | Metadata Featured Videos |
| `GET /api/news` | JKT48 Connect | Daftar dan detail berita |
| `GET /api/media` | jkt48.com | Proxy gambar berita (hanya https dan host yang diizinkan) |
| `GET /api/hls` | CDN IDN dan Showroom | Proxy HLS untuk pemutar live |
| `POST /api/chat` | Google Gemini | Chatbot dengan filter, rate limit, dan aturan anti-halusinasi |

Setiap endpoint punya tiga bagian: logika di `server/`, pembungkus Vercel di `api/`, dan plugin dev di `vite.config.js`.

### Menyiapkan Supabase

1. Buat proyek di Supabase.
2. Buka SQL Editor, tempel isi `supabase/schema.sql`, lalu jalankan sekali.
3. Isi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY`.

Tabel dilindungi RLS tanpa policy publik, sehingga hanya server yang bisa mengaksesnya. Tanpa Supabase, server memakai memori (hilang saat restart) dan browser tetap menyimpan salinan di localStorage.

---

## Mengganti Konten

Hampir semua teks dan data ada di file data pada folder halaman masing-masing (`src/pages/...`) dan `src/common/data/`, tidak perlu menyentuh komponen.

| Yang diubah | File |
|---|---|
| Teks Home, menu header, berita, tautan sosial | `src/common/data/content.js` |
| Profil dan milestone Kimmy | `src/pages/about/kimmy/data/kimmy.js` |
| Fanbase, struktur organisasi, galeri | `src/pages/about/vyrezta/data/vyrezta.js` |
| Foto dan album Gallery | `src/pages/gallery/data/gallery.js` |
| Halaman Project | `src/pages/project/<nama>/data/<nama>.js` (pinnacle, saisho, vishalarasa, aurora, nalura) |
| Halaman Merchandise | `src/pages/merchandise/feed-me/data/feedme.js`, `stay-alive/stayalive.js`, `birthday/birthday.js` |
| Kegiatan komunitas di kalender | `src/pages/schedule/schedule/data/calendar.js` |
| Halaman Gabung | `src/pages/join/data/join.js` |
| Akun yang dipantau di Streaming | `shared/live.js` atau ENV `LIVE_MEMBERS` |

Foto ditaruh di `public/images/...` lalu dirujuk dengan awalan garis miring, contoh `/images/gallery/kimmy1.jfif`. Isi `src` yang kosong akan memakai ilustrasi bawaan. Chatbot membaca data yang sama secara otomatis, jadi jawabannya ikut berubah saat konten diubah.

---

## Menambah Halaman Baru

1. Buat folder halaman di `src/pages/<tab>/<halaman>/` berisi komponen (.jsx), data (.js), dan CSS-nya, lalu impor CSS di `src/main.jsx`.
2. Daftarkan route di `ROUTE_PATH` dan `getRoute()` pada `src/common/hooks/hooks.js`.
3. Pasang komponen di `src/App.jsx` beserta label dan judul tab.
4. Tambahkan item menu di `navItems` pada `src/common/data/content.js`.
5. Daftarkan halaman ke `PAGES` di `server/knowledge.js` agar chatbot mengetahuinya.

---

## Teknologi

| Lapisan | Teknologi | Fungsi |
|---|---|---|
| Framework | React 19 | Antarmuka berbasis komponen |
| Build Tool | Vite 6 | Server pengembangan dan bundling produksi |
| Styling | CSS biasa dengan token | Tema terang dan gelap, satu file CSS per halaman |
| Struktur Organisasi | react-organizational-chart | Bagan organisasi di About VYRÉZTA |
| Backend | Vercel Functions dan Edge Function | Proxy API, cache, proxy video |
| Database | Supabase (PostgreSQL) | Penyimpanan jadwal dan riwayat live |
| Data Eksternal | JKT48 Connect, YouTube Data API v3 | Jadwal, sosmed, live, berita, video |
| AI | Google Gemini | Chatbot khusus fanbase |
| Pemutar | hls.js | Pemutaran siaran live HLS |
| Hosting | Vercel | Deployment otomatis dan CDN global |

---

## Deployment

Proyek sudah dikonfigurasi untuk Vercel lewat `vercel.json` (framework Vite, `pnpm install --frozen-lockfile`, keluaran `dist`, cache panjang untuk `/assets`, batas durasi tiap fungsi, dan `rewrites` yang mengarahkan semua alamat halaman ke `index.html`). Aturan rewrite wajib ada karena website memakai URL bersih tanpa #. Jika memakai hosting lain (Netlify, Nginx, dan sebagainya), buat aturan serupa: semua path selain `/api` dan file statis dikembalikan ke `index.html`.

1. Dorong repositori ke GitHub.
2. Impor proyek ke [Vercel](https://vercel.com).
3. Isi Environment Variables sesuai tabel di atas.
4. Deploy. Setiap push ke branch utama memicu deployment ulang otomatis.

Bila mengganti atau menambah key, lakukan Redeploy agar nilai baru terbaca.

---

## Roadmap

Daftar berikut hanya arah umum, bukan jadwal rilis tetap.

- Project dan merchandise baru seiring kegiatan fanbase
- Penambahan konten asli pada halaman yang masih memakai data contoh
- Penyempurnaan performa dan aksesibilitas di perangkat spek rendah
- Perluasan pengetahuan chatbot mengikuti halaman baru

---

## Kontak

VYRÉZTA dapat dihubungi melalui kanal resmi yang tercantum pada bagian footer dan halaman About VYRÉZTA di website.

---

## Lisensi

Proyek ini beserta seluruh branding, aset, foto, dan konten milik VYRÉZTA. Seluruh hak dilindungi. Data jadwal, berita, dan siaran bersumber dari JKT48 Connect, IDN Live, Showroom, dan JKT48 serta tetap menjadi milik pemiliknya masing-masing.

---

<div align="center">

**Terbang bersama, VYRÉZTA!**

[Kembali ke Atas](#vyrézta)

</div>