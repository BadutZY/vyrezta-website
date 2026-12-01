# CLAUDE.md - Panduan Kerja untuk Proyek VYRÉZTA

Dokumen ini dibaca Claude Code di awal setiap sesi. Isinya menjelaskan apa proyek ini, bagaimana strukturnya, aturan yang wajib diikuti, dan langkah baku untuk tugas yang paling sering muncul. Bila ada konflik antara dokumen ini dan permintaan eksplisit dari pemilik proyek, ikuti permintaan pemilik proyek.

---

## 1. Ringkasan Proyek

- **Nama:** VYRÉZTA (dibaca "Vyrézta"), proyek SIMULASI/portofolio pribadi (BUKAN website resmi fanbase) bergaya fanbase Victoria Kimberly (Kimmy), member JKT48. Izin terbatas dari Tim IT Cavallery: tidak boleh dipublikasikan ke publik atau dikomersialkan, disclaimer + kredit Cavallery wajib tampil di halaman utama dan footer (src/common/data/disclaimer.js), tidak boleh memakai aset/data/API/source code Cavallery, dan tidak boleh ada tautan ke akun resmi fanbase asli.
- **Jenis:** Aplikasi satu halaman (SPA) React 19 + Vite 6, JavaScript murni (tanpa TypeScript), tanpa library UI dan tanpa Tailwind.
- **Backend:** Fungsi server di folder `server/`, dibungkus Vercel Functions di `api/`. Saat `dev`, plugin di `vite.config.js` menyajikan route yang sama.
- **Layanan luar:** JKT48 Connect (jadwal, sosmed, live, berita), YouTube Data API v3, Supabase (penyimpanan jadwal), Google Gemini (chatbot), CDN IDN Live dan Showroom (video).
- **Hosting:** Vercel. Build memakai `pnpm`.
- **Bahasa konten website:** Indonesia. Bahasa komentar kode: Indonesia.
- **Dependensi runtime hanya tiga:** `react`, `react-dom`, `react-organizational-chart`. Jangan menambah dependensi baru tanpa alasan kuat.

---

## 2. Perintah Penting

```bash
pnpm install          # atau npm install
pnpm dev              # dev server + semua route /api/* (http://localhost:5173)
pnpm build            # build produksi ke dist/
pnpm preview          # pratinjau build
pnpm check:marquee    # validasi teks pita marquee (wajib setelah mengubah marquee)
pnpm test:chat        # uji chatbot offline
pnpm test:chat -- --live   # uji chatbot dengan Gemini sungguhan (butuh GEMINI_API_KEY)
```

Tidak ada linter, formatter, atau test runner lain. Pemeriksaan minimum sebelum menyatakan pekerjaan selesai: `pnpm build` harus lolos.

---

## 3. Aturan Wajib (Jangan Dilanggar)

1. **Tanpa emoji** di teks website, data, komentar, dan jawaban chatbot. Pakai ikon SVG dari `src/common/components/Icons.jsx` bila butuh simbol.
2. **Tanpa tanda pisah panjang** (em dash dan en dash) di dokumen dan teks baru. Pakai tanda hubung biasa (`-`) atau koma.
3. **Rahasia hanya di server.** API key tidak boleh masuk bundle browser. Jangan memakai awalan `VITE_` untuk rahasia baru, jangan membaca `process.env` di `src/`, dan jangan mengirim key ke browser lewat respons API.
4. **Jangan membaca atau mencetak isi `.env`.** File itu berisi key asli. Rujuk `.env.example` untuk daftar variabel. `.env` dan `.env.*` sudah ada di `.gitignore`.
5. **Konten hidup di file data pada folder halaman (`src/pages/**`) dan `src/common/data/`.** Jangan menanam teks, harga, tanggal, atau path foto langsung di komponen bila bisa ditaruh di file data.
6. **Perubahan visual tidak boleh merusak halaman lain.** Warna tema khusus (Nalura, Feed Me, Stay Alive, Birthday) ditimpa pada kelas pembungkus halaman itu saja, bukan di `:root`.
7. **Hormati `prefers-reduced-motion`.** Setiap animasi baru harus punya versi mati untuk pengguna yang memintanya (lihat `prefersReducedMotion()` di `hooks.js` dan blok `@media (prefers-reduced-motion)` di CSS yang ada).
8. **Jaga performa HP spek rendah** (lihat bagian 8). Proyek ini sudah beberapa kali dioptimalkan karena patah-patah dan freeze di HP.
9. **Hemat kuota API.** Semua panggilan ke JKT48 Connect dan YouTube harus lewat cache server. Jangan menambah polling agresif dari browser.
10. **Jangan menyentuh aset besar tanpa diminta.** Folder `public/project/`, `public/images/`, dan video `.mp4` tidak boleh dihapus, diganti, atau dikompres sembarangan.

---

## 4. Struktur Direktori

```
api/            Pembungkus Vercel Function (tipis). hls.js memakai Edge runtime.
server/         Seluruh logika backend. Satu file per fitur.
shared/         Kode yang dipakai server DAN browser (kimmy, live, news, time, emoji).
src/
  main.jsx      Entry point (juga mengimpor semua CSS, URUTAN IMPOR = URUTAN CASCADE, jangan diubah sembarangan)
  App.jsx       Router, transisi halaman, pemasangan semua halaman
  common/       Dipakai semua halaman: components/ (Chrome, Common, Icons, Logo, PhotoModal),
                chat/ (ChatWidget + chat.css), hooks/ (hooks.js, youtube.js), data/ (content.js),
                styles/ (tokens.css, layout.css, photo-modal.css)
  pages/        Satu folder per tab header, di dalamnya satu folder per halaman.
                Isi tiap folder halaman: kode utama halaman (.jsx) di luar, sisanya dipisah ke sub-folder
                css/ (gaya), data/ (konten), js/ (hook dan logika khusus halaman), pages/ (sub-halaman, mis. detail berita).
                Sub-folder hanya dibuat bila ada isinya.
    home/  about/{kimmy,vyrezta}/  project/{pinnacle,saisho,vishalarasa,aurora,nalura}/
    gallery/  merchandise/{feed-me,stay-alive,birthday}/  schedule/{schedule,streaming,news}/  join/
public/         Aset statis (gambar, video, audio, manifest, ikon)
supabase/       schema.sql (dijalankan sekali oleh pemilik)
scripts/        check-marquee.mjs, test-chat.mjs
vite.config.js  Plugin dev yang meniru semua route /api/*
vercel.json     Build, cache aset, maxDuration tiap fungsi
OPTIMASI-MOBILE.md   Riwayat dan alasan optimasi performa (baca sebelum mengubah animasi)
```

### Peta halaman, data, komponen, dan gaya

Semua path di bawah relatif terhadap `src/pages/`. File .jsx utama ada di folder halaman, css di `css/`, data di `data/`, hook di `js/`, sub-halaman di `pages/`.

| Halaman | Route (path) | Folder | Isi folder | Gaya (prefix kelas) |
|---|---|---|---|---|
| Home | `/` | `home/` | `Hero`, `Sections`, `Sections2`, `videos.js` (+ `common/data/content.js`) | `common/styles/layout.css`, `home/sections.css` |
| About Kimmy | `/about/kimmy` | `about/kimmy/` | `AboutKimmy.jsx`, `kimmy.js`, `kimmySocial.js`, `kimmyVideos.js`, `social.js` | `about.css` (`ab-`, `ms-`, `lb`) |
| About VYRÉZTA | `/about/vyrezta` | `about/vyrezta/` | `AboutVyrezta.jsx`, `vyrezta.js` | `vyrezta.css` |
| Project (5) | `/project/<nama>` | `project/<nama>/` | `Project<Nama>.jsx`, `data/<nama>.js` | `css/<nama>.css` (`pp-`, `sr-`, `vh-`, `au-`, `nx-`); modal foto `pm-` di `common/styles/photo-modal.css` |
| Gallery | `/gallery` | `gallery/` | `Gallery.jsx`, `gallery.js` | `gallery.css` (`glr-`) |
| Merchandise (3) | `/merchandise/<nama>` | `merchandise/{feed-me,stay-alive,birthday}/` | `MerchFeedMe/StayAlive/MerchBirthday.jsx`, `feedme/stayalive/birthday.js` | `merch.css` (`fm-`), `stayalive.css` (`sa-`), `birthday.css` (`bd-`) |
| Schedule | `/jadwal`, `/jadwal/<id>` | `schedule/schedule/` | `Schedule.jsx`, `schedule.js` (hook), `calendar.js` + API | `schedule.css` |
| Streaming | `/streaming` | `schedule/streaming/` | `Streaming.jsx`, `live.js`, `replay.js` + `shared/live.js` | `streaming.css` (`stm-`, `stc-`, `stp-`) |
| News | `/news`, `/news/<id>` | `schedule/news/` | `News.jsx`, `NewsDetail.jsx`, `news.js`, `sanitize.js` | `news.css` |
| Gabung | `/gabung` | `join/` | `Join.jsx`, `join.js` | `join.css` |
| Chatbot | semua halaman | `common/chat/` | `ChatWidget.jsx` (+ `server/knowledge.js`) | `chat.css` |

Catatan: ada beberapa ketergantungan antarhalaman yang sudah ada sejak awal. `ProjectPinnacle.jsx` mengekspor `SubNav`, `Outro`, `Video`, `useFlow` yang dipakai Project lain dan Merchandise. `AboutKimmy.jsx` mengekspor `Photo`, `Topo`. `MerchFeedMe.jsx` mengekspor `Head`, `Lightbox`, `Rich` yang dipakai Stay Alive dan Birthday. `merch.css` (kelas `fm-`) juga dipakai Stay Alive dan Birthday, dan `about.css` (`ab-`) dipakai halaman lain.

Komponen bersama (`src/common/components/`): `Chrome.jsx` (navbar, drawer mobile, loader, progress scroll, embers), `Common.jsx` (marquee), `PhotoModal.jsx` (modal foto Project dan About VYRÉZTA), `Logo.jsx`, `Icons.jsx`.

---

## 5. Arsitektur Frontend

### Router History API
- Tidak ada React Router. Router ada di `src/common/hooks/hooks.js`: `ROUTE_PATH` (nama route ke path), `matchRoute(path)` dan `getRoute()` (path ke nama route), `useRoute()`, `navigate(route, section)`, serta `pushUrl`/`replaceUrl`/`onUrlChange` untuk URL di dalam halaman (detail jadwal dan berita). Tautan internal biasa `<a href="/news/123">` otomatis ditangani oleh `installLinkInterceptor()` (dipasang di `App.jsx`), jadi tidak perlu `onClick` khusus.
- Router memakai History API (URL bersih tanpa `#`) dan Vite `base: '/'`. Hosting wajib mengembalikan `index.html` untuk semua path halaman: di Vercel ini dilakukan oleh `rewrites` di `vercel.json` (jangan dihapus). Tautan lama berformat `#/path` otomatis dialihkan ke `/path` oleh `hooks.js`.
- Transisi antar halaman (tirai berlapis) diatur di `App.jsx` (`phase`, `shown`, `T_SWAP`, `T_OPEN`). Halaman diganti saat layar tertutup penuh.
- `ROUTE_LABEL` dan `ROUTE_TITLE` di `App.jsx` harus ikut diisi untuk setiap route baru.

### Menu
Menu header dibangun dari `navItems` di `src/common/data/content.js`. Item dengan `children` menjadi dropdown (dan accordion di drawer mobile). Item dengan `soon: true` tampil "Segera". Properti `also` memetakan route turunan (misal `news-detail`) agar menu tetap aktif.

### State dan data API
- Tiap sumber data punya hook sendiri di folder halaman yang memakainya (`schedule/schedule/schedule.js`, `about/kimmy/social.js`, `schedule/streaming/live.js` dan `replay.js`, `schedule/news/news.js`), kecuali `youtube.js` di `common/hooks/`. Pola: tampilkan salinan localStorage seketika, lalu segarkan dari `/api/*`.
- localStorage yang dipakai: `vyrezta-theme`, `vyrezta-follow-kimmy`, plus cache tiap hook. Selalu bungkus akses localStorage dengan try/catch.
- Hook umum di `common/hooks/hooks.js`: `useInView`, `useTheme`, `useScrolled`, `useScrollProgress`, `useScrollSpy`, `useCountUp`, `useDragScroll`, `usePresence`, `useScrollLock` / `useScrollLockSoft`, `goTo`.

### Styling
- Warna dan token ada di `src/common/styles/tokens.css` (varian terang dan `[data-theme='dark']`). Palet: `#A80000`, `#E50914`, `#C7372F`, `#E8B894`, `#F9EAD6`, abu-abu netral. Warna gelap `--ink #1C0807`.
- Satu file CSS per halaman (di folder halamannya), kelas diberi **prefix khusus halaman** (tabel di atas). Kelas baru wajib memakai prefix halaman yang bersangkutan agar tidak bentrok.
- Font: Anton (judul besar), Plus Jakarta Sans (isi), Caveat (tulisan tangan), Playfair Display (merchandise), Noto Sans Devanagari (Vishalarasa). Dimuat dari Google Fonts di `index.html`.

---

## 6. Arsitektur Backend

### Pola satu endpoint
Setiap endpoint punya tiga bagian yang harus selaras:

```
server/<fitur>.js     export async function handleXxx(env, query?) -> { status, headers?, body }
api/<fitur>.js        Vercel handler: memanggil handleXxx(process.env), menyalin headers, res.status().json()
vite.config.js        plugin <fitur>Api(mode): middleware dev yang memanggil handleXxx lewat ssrLoadModule
```

Daftar endpoint:

| Endpoint | Server | Catatan |
|---|---|---|
| `GET /api/jadwal` | `server/jkt48.js` (`handleJadwal`) | Sinkronisasi jadwal, Supabase, juga memicu pencatatan live ke kalender |
| `GET /api/sosmed` | `server/social.js` | 2 request per putaran, cache `SOSMED_CACHE_MIN` |
| `GET /api/live` | `server/live.js` | Status live, profil, statistik, `recordLive` ke kalender |
| `GET /api/replay` | `server/replay.js` | Video terbaru dari 2 playlist YouTube |
| `GET /api/youtube` | `server/youtube.js` | Metadata video, parameter `ids` (maks 50, 11 karakter) |
| `GET /api/news` | `server/news.js` | `?page&perpage` atau `?id=` |
| `GET /api/media` | `server/media.js` | Proxy gambar, hanya https dan host `jkt48.com` / `jkt48connect.app` |
| `GET /api/hls` | `server/hls.js` | Proxy HLS, Edge Function, URL asli di-base64url |
| `POST /api/chat` | `server/chat.js` | Gemini, rate limit per IP |

### Checklist menambah endpoint baru
1. Buat `server/<fitur>.js` dengan fungsi `handleXxx(env, query)` yang mengembalikan `{ status, headers, body }`. Jangan melempar error ke luar tanpa ditangkap.
2. Buat `api/<fitur>.js` mengikuti pola `api/live.js` (hanya GET dan HEAD, tangani error 500 dengan `Cache-Control: no-store`).
3. Tambahkan plugin dev di `vite.config.js` dan daftarkan di array `plugins`.
4. Tambahkan `maxDuration` di `vercel.json` bila fungsi memanggil layanan luar.
5. Tambahkan variabel baru ke `.env.example` (nilai berupa placeholder) dan README bagian Variabel Lingkungan.
6. Beri cache di memori server (`globalThis.__vyrezta_*` agar bertahan antar-request) dan header `Cache-Control` yang sesuai.

### Aturan layanan luar
- JKT48 Connect: kuota bulanan terbatas. 401 berarti key salah, 429 berarti kuota habis. Saat gagal, tampilkan data terakhir yang tersimpan, jangan kosongkan halaman. `quotaReserve` di `CFG` (jkt48.js) menghentikan pengecekan detail saat sisa kuota rendah.
- Beberapa API key: `server/apiKeys.js` membaca `JKT48CONNECT_API_KEY` (boleh berisi banyak key dipisah koma), `JKT48CONNECT_API_KEYS`, dan `JKT48CONNECT_API_KEY_2` sampai `_10`. `makeClient` di `jkt48.js` dan `social.js` mencoba key satu per satu: 429 atau 401 membuat key itu diistirahatkan (sampai `resets_at`, atau 1 jam bila tidak ada) lalu request diulang dengan key berikutnya. Status istirahat disimpan di memori modul. `live.js` dan `news.js` memakai `makeClient` dari `jkt48.js`, jadi otomatis ikut. Jangan membuat klien baru yang membaca `JKT48CONNECT_API_KEY` langsung, selalu lewat `createKeyPool`. Respons `/api/jadwal` memuat `meta.keys` (`total` dan `available`) untuk pengecekan, tanpa membuka isi key.
- Jadwal: hanya show atau event yang lineup-nya memuat Kimmy (id 244, slug `victoria-kimberly`, lihat `shared/kimmy.js`) yang disimpan. Show yang sudah lewat lebih dari 12 jam dibekukan. Lineup kosong sementara tidak boleh menghapus jadwal yang sudah tersimpan.
- Sesi live Kimmy dicatat ke tabel `kimmy_schedule` dengan `kind: 'live'` (tidak perlu ubah skema). Satu catatan per sesi, jam mulai dan selesai sengaja tidak ditampilkan.
- Semua perhitungan waktu dalam WIB lewat `shared/time.js`.
- Sosmed: hanya X dan TikTok. Instagram tidak dipakai. `src/pages/about/kimmy/data/kimmySocial.js` adalah cadangan manual saat data otomatis kosong.

---

## 7. Variabel Lingkungan

Sumber daftar: `.env.example`. Lokal memakai `.env.local` (atau `.env`), produksi di Vercel Environment Variables. Setelah mengubah di Vercel, lakukan Redeploy.

| Variabel | Dipakai oleh | Catatan |
|---|---|---|
| `JKT48CONNECT_API_KEY` | jkt48, social, live, news | Key untuk semua fitur JKT48 Connect. Boleh banyak key dipisah koma |
| `JKT48CONNECT_API_KEY_2` sampai `_10`, `JKT48CONNECT_API_KEYS` | jkt48, social, live, news | Opsional. Key cadangan, dipakai otomatis bila kuota key sebelumnya habis |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | jkt48, live | Tanpa ini penyimpanan hanya di memori server |
| `YOUTUBE_API_KEY` | youtube, replay | Server juga menerima `VITE_YOUTUBE_API_KEY` sebagai cadangan. Pakai nama tanpa `VITE_` untuk key baru |
| `GEMINI_API_KEY` | chat | Wajib untuk chatbot |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `GEMINI_THINKING_LEVEL`, `GEMINI_TEMPERATURE`, `GEMINI_BASE_URL` | chat | Opsional |
| `CHAT_RATE_PER_MIN`, `CHAT_RATE_PER_HOUR` | chat | Default 10 dan 80 per IP |
| `SYNC_INTERVAL_MIN` | jkt48 | Default 60 |
| `SOSMED_CACHE_MIN` | social | Default 30 |
| `LIVE_CACHE_SEC`, `LIVE_CALENDAR_CHECK_SEC` | live | Default 20 dan 120 |
| `LIVE_MEMBERS`, `LIVE_CALENDAR_MEMBERS` | live | Akun yang dipantau. `*` = semua member. Untuk uji dengan member lain, hapus lagi setelah selesai |
| `LIVE_NAME`, `LIVE_PHOTO`, `LIVE_IDN_USERNAME`, `LIVE_SHOWROOM_KEY`, `LIVE_MEMBER_SLUG` | live | Menimpa `DEFAULT_PROFILE` di `shared/live.js` |
| `PROFILE_CACHE_MIN` | live | Default 30 |
| `REPLAY_CACHE_MIN`, `REPLAY_IDN_PLAYLIST`, `REPLAY_SHOWROOM_PLAYLIST` | replay | Playlist boleh ID atau link |
| `YOUTUBE_CACHE_MIN` | youtube | Default 360 |

Default akun Streaming adalah **Kimmy** (`DEFAULT_TARGETS`, `DEFAULT_LABEL`, `DEFAULT_PROFILE` di `shared/live.js`). Bila mengganti akun untuk uji, ganti profil agar sesuai.

---

## 8. Aturan Performa Mobile

Ringkasan dari `OPTIMASI-MOBILE.md` (baca file itu sebelum mengubah animasi, modal, atau scroll):

- **Jangan `setState` pada setiap frame scroll di `App`.** Progress scroll dan tombol "ke atas" memakai komponen mandiri (`ScrollUi`) yang mengubah DOM langsung. Navbar memakai `useScrolled` yang hanya berubah saat melewati ambang.
- **Hindari `backdrop-filter` dan `filter: blur` di HP**, terutama layar penuh atau di atas elemen beranimasi. Pakai latar hampir solid atau gradasi radial.
- **Animasi lewat `transform` dan `opacity`** (komposit GPU). Hindari menganimasikan `height`, `width`, `top`, `left`, atau `stroke-dasharray` pada SVG besar.
- **Modal:** saat terbuka, `html.lb-open` menjeda animasi latar lewat daftar selector tertarget (bukan `*`). Kunci scroll modal memakai `useScrollLockSoft` (tanpa mengubah `overflow` html dan tanpa membaca `clientWidth`). Daftar kartu di belakang modal di-`memo`.
- **Embed X dan TikTok** hanya dipasang saat section dekat layar dan dilepas saat jauh, dengan ukuran kartu tetap. Jangan membiarkan iframe aktif terus.
- **Hero** menjeda animasi dan slider saat keluar layar (IntersectionObserver). Hover hanya untuk mouse.
- **Gambar:** `decoding="async"`, gambar pertama `fetchpriority="high"`, ukuran hero sekitar 900px.
- **Event resize:** jangan menghitung ulang tata letak saat bilah alamat HP naik turun, hanya saat ukuran konten benar-benar berubah.
- Setelah mengubah animasi atau modal, pertimbangkan dampaknya pada HP spek rendah dan jelaskan di hasil kerja bagaimana dampak itu dijaga.

---

## 9. Chatbot

- Hanya menjawab seputar **Kimmy, VYRÉZTA, dan isi website**. Pertanyaan teknis (API, framework, kode, model AI) dan di luar topik ditolak dengan jawaban baku.
- **Knowledge dibangun otomatis** dari file data di `src/pages/**` dan `src/common/data/` oleh `server/knowledge.js`. Mengubah data berarti chatbot ikut berubah. Halaman baru wajib ditambahkan ke `PAGES` di file itu.
- **Anti-emoji tiga lapis:** prompt melarang emoji, `shared/emoji.js` membuang emoji dari riwayat masuk dan jawaban keluar (`server/chat.js`), dan `ChatWidget.jsx` membuangnya di browser. Jangan menghapus salah satu lapis.
- Rate limit per IP lewat `CHAT_RATE_PER_MIN` dan `CHAT_RATE_PER_HOUR`. Model utama punya model cadangan otomatis.
- Setelah mengubah `server/chat.js`, `server/knowledge.js`, atau `shared/emoji.js`, jalankan `pnpm test:chat`.
- Bila key pernah terbagikan di tempat publik, sarankan pemilik membuat key baru dan menghapus yang lama.

---

## 10. Keamanan

- `server/hls.js` menolak target lokal, privat, dan IP literal (SSRF), hanya domain publik lewat https port 443. Jangan melonggarkan aturan ini.
- `server/media.js` hanya mengizinkan https dan host yang di-allowlist, memeriksa ulang redirect, menolak SVG, dan membatasi ukuran 8 MB.
- HTML dari API (isi berita) wajib dilewatkan `src/pages/schedule/news/js/sanitize.js` (allowlist) sebelum dirender. Jangan memakai `dangerouslySetInnerHTML` pada data luar tanpa sanitasi.
- Tabel Supabase memakai RLS tanpa policy publik. Hanya server dengan service role yang boleh mengakses. Jangan pernah memakai service role di browser.
- Jangan mencatat (log) key, token, atau isi `.env`.

---

## 11. Panduan Tugas Umum

### A. Mengganti teks, foto, harga, atau tanggal
1. Cari file data di folder halamannya (`src/pages/<tab>/<halaman>/data/<halaman>.js`). Ubah di sana.
2. Foto: file ditaruh di `public/images/...` (atau `public/project/...`), dirujuk dengan awalan `/`. `src` kosong = ilustrasi bawaan.
3. Jangan lupa chatbot membaca data yang sama, jadi tidak perlu diubah terpisah.

### B. Menambah foto Gallery
1. Taruh file di `public/images/gallery/`.
2. Tambah item di `photos` pada `src/pages/gallery/data/gallery.js` (`id`, `src`, `title`, `caption`, `tag`, `alt`, `album`). Filter, hitungan, dan mozaik otomatis menyesuaikan.
3. Isi `hero.featured` hanya dengan id foto yang ada.

### C. Menambah halaman Project atau Merchandise
1. Salin folder halaman yang paling mirip di `src/pages/<tab>/` (komponen utama + `data/` + `css/` berprefix), lalu impor CSS-nya di `src/main.jsx`.
2. Daftarkan route: `ROUTE_PATH` dan `getRoute()` di `common/hooks/hooks.js`, import dan render di `App.jsx`, isi `ROUTE_LABEL` dan `ROUTE_TITLE`.
3. Tambah item menu di `navItems` (`common/data/content.js`), ganti `soon: true` menjadi `to: '<route>'` bila sudah siap.
4. Tambah ke `PAGES` di `server/knowledge.js`.
5. Bila halaman punya tema warna sendiri, timpa token pada kelas pembungkus halaman saja, sediakan varian terang dan gelap.

### D. Mengubah teks marquee
Teks ada di export `marquees` pada file data halaman. Isi tiap slot harus sesuai section di sekitarnya dan tidak boleh sama dengan slot lain di halaman yang sama. Jalankan `pnpm check:marquee` sesudahnya.

### E. Mengganti akun yang dipantau di Streaming (untuk uji)
Set `LIVE_MEMBERS` (dan bila perlu `LIVE_CALENDAR_MEMBERS` serta profil `LIVE_*`) di `.env.local`. Jangan mengubah kode. Ingatkan pemilik untuk mengembalikannya ke Kimmy setelah uji.

### F. Memperbaiki lag atau freeze
Baca bagian 8 dan `OPTIMASI-MOBILE.md`. Cari penyebab dahulu (setState per frame, blur layar penuh, iframe aktif, animasi `height`), perbaiki akar masalahnya, jangan hanya menyembunyikan gejala.

### G. Mengubah jadwal, live, atau sosmed
Ubah logika di `server/`, bukan di komponen. Pertahankan perilaku cache dan fallback. Tampilan di `Schedule.jsx`, `Streaming.jsx`, dan `AboutKimmy.jsx` (fungsi `Social`).

---

## 12. Hal yang Sering Menjebak

- `pnpm-lock.yaml` dan `package-lock.json` sama-sama ada. Vercel memakai `pnpm install --frozen-lockfile`, jadi bila menambah dependensi, perbarui `pnpm-lock.yaml`.
- Vite `base: '/'`: path aset publik di kode memakai awalan `/` (contoh `/images/...`), jangan mengganti ke path relatif karena halaman seperti `/about/kimmy` akan gagal memuat aset.
- Plugin dev di `vite.config.js` membaca env lewat `loadEnv(mode, cwd, '')`. Variabel server baru otomatis terbaca saat dev, tetapi dev server perlu di-restart setelah `.env.local` berubah.
- `hls.js` (library pemutar) dan `api/hls.js` (proxy) adalah dua hal berbeda.
- Tiga tempat harus selaras untuk endpoint baru: `server/`, `api/`, dan `vite.config.js`. Lupa salah satu berarti jalan di produksi tetapi mati saat dev, atau sebaliknya.
- Catatan lama di dokumen atau komentar kadang menyebut akun Streaming "Daisy". Kode saat ini default ke Kimmy. Percayai `shared/live.js`.
- Nama halaman di teks website memakai huruf É pada "VYRÉZTA". Pertahankan ejaan itu pada teks yang tampil. Nama paket dan identifier kode tetap ASCII.
- `.gitignore` memuat `*.zip`, jadi arsip proyek tidak ikut ter-commit.

---

## 13. Standar Penulisan Kode

- JavaScript modern (ES modules), komponen fungsi dengan hook. Tidak ada TypeScript.
- Komentar dalam bahasa Indonesia, jelaskan alasan, bukan sekadar apa yang dilakukan baris kode.
- Pertahankan gaya file yang sedang diedit (indentasi 2 spasi, tanda kutip tunggal, titik koma).
- Fungsi server harus tahan gagal: timeout, retry terbatas, dan hasil cadangan. Jangan membuat halaman kosong karena satu API gagal.
- Aksesibilitas: tombol punya label (`aria-label`), modal bisa ditutup dengan `Esc`, fokus tidak hilang, kontras teks memenuhi WCAG AA.
- Jangan menambah file atau abstraksi baru bila perubahan kecil cukup dilakukan di file yang sudah ada.

---

## 14. Alur Kerja yang Diharapkan

1. **Pahami dulu.** Baca file yang relevan (data, komponen, CSS, server) sebelum mengubah. Bila permintaan ambigu dan bisa mengubah hasil secara besar, ajukan satu pertanyaan singkat, selain itu ambil asumsi paling masuk akal dan sebutkan.
2. **Ubah seperlunya.** Sentuh hanya file yang berkaitan. Jangan merapikan atau memformat ulang file lain.
3. **Verifikasi.** Jalankan `pnpm build`. Jalankan `pnpm check:marquee` bila marquee berubah, dan `pnpm test:chat` bila chatbot, knowledge, atau emoji berubah.
4. **Laporkan singkat.** Jelaskan apa yang berubah, di file mana, dan apa yang perlu dilakukan pemilik (misal isi ENV, jalankan SQL, taruh foto, Redeploy).

### Cara menyerahkan hasil kepada pemilik proyek
Pemilik proyek lebih suka hasil siap salin-tempel:
- Berikan **kode lengkap dari setiap file yang diubah** (bukan potongan, bukan diff, bukan zip), sehingga bisa langsung disalin.
- Sertakan file lewat `present_files` bila tersedia, dan sebutkan dengan jelas **letak setiap file** di dalam proyek (misal `src/pages/schedule/streaming/Streaming.jsx`).
- Komunikasi dalam bahasa Indonesia.
- Bila ada foto atau aset yang harus ditaruh sendiri oleh pemilik, sebutkan nama file dan folder tujuannya.

---

## 15. Referensi Cepat

| Butuh | Lihat |
|---|---|
| Menu dan item dropdown | `src/common/data/content.js` (`navItems`) |
| Daftar route | `src/common/hooks/hooks.js` (`ROUTE_PATH`, `getRoute`) |
| Judul tab dan label breadcrumb | `src/App.jsx` (`ROUTE_TITLE`, `ROUTE_LABEL`) |
| Warna dan tema | `src/common/styles/tokens.css` |
| Identitas Kimmy untuk pencocokan lineup | `shared/kimmy.js` |
| Akun dan profil Streaming | `shared/live.js` |
| Batas dan jeda sinkronisasi jadwal | `CFG` di `server/jkt48.js` |
| Halaman yang diketahui chatbot | `PAGES` di `server/knowledge.js` |
| Skema database | `supabase/schema.sql` |
| Riwayat optimasi performa | `OPTIMASI-MOBILE.md` |