# Catatan Optimasi Mobile

## Global (penyebab utama patah-patah)
- `App.jsx` + `hooks.js` + `Chrome.jsx`: sebelumnya setiap frame scroll memanggil setState di App sehingga SELURUH halaman
  (Hero, Milestone, dll.) dirender ulang puluhan kali/detik. Sekarang progress bar & tombol "ke atas" diupdate langsung ke DOM
  (`ScrollUi` mandiri), dan navbar memakai `useScrolled` yang hanya berubah saat melewati ambang 30px.
- Navbar (saat scrolled) di HP: `backdrop-filter` diganti latar hampir solid.

## Home / Hero
- Kontur: 16 path yang dianimasikan satu-satu (repaint SVG tiap frame) -> 4 lapisan SVG yang dianimasikan lewat transform (GPU). Tampilan sama.
- Api di bawah foto: `filter: blur(14px)` pada elemen bergerak -> gradasi radial lembut (HP/tablet saja; desktop tetap asli).
- `mix-blend-mode` logo latar dimatikan di HP; `filter: brightness` pada slide keluar diganti lapisan gelap beserta opacity.
- Hero otomatis menjeda semua animasi + slider saat keluar layar (IntersectionObserver).
- Slider tidak lagi "tersangkut" jeda di layar sentuh (hover hanya untuk mouse).
- Foto hero dikecilkan 900px (±530KB -> ±260KB), `decoding=async`, foto pertama `fetchpriority=high`.

## Milestone (About Kimmy)
- Garis merah + glow blur tidak lagi digambar ulang tiap frame lewat stroke-dasharray pada SVG setinggi halaman.
  Kini digambar sekali, lalu dibuka dengan mengubah tinggi 1 pembungkus (hasil visual sama).
- Jalur tidak dihitung ulang lagi ketika bilah alamat HP naik/turun (event resize) - hanya saat ukuran konten benar-benar berubah.
- State `reached/years` hanya di-set saat nilainya naik; `will-change` permanen pada semua kartu dihapus.
- HP: kartu muncul tanpa filter blur (fade + geser + zoom tetap).
- Modal polaroid di HP diperkecil (foto maks 250px / 38% tinggi layar, padding, judul, tombol X), tanpa backdrop blur.

## Modal Milestone (About Kimmy) - freeze saat buka/tutup
- Penyebab: `backdrop-filter: blur` layar penuh di atas halaman yang masih menjalankan puluhan animasi (marquee, api, ping, penjelajah),
  sehingga browser mem-blur ulang seluruh latar di setiap frame -> modal & hover tombol X tertunda, lalu animasi latar terlambat jalan setelah ditutup.
- Perbaikan:
  - Blur latar modal dihapus (diganti latar gelap 90%), bayangan polaroid diringankan, `.lb` diberi `contain: layout paint`.
  - Saat modal terbuka, `html.lb-open` menjeda semua animasi latar (`animation-play-state: paused`); animasi modal tetap jalan, latar lanjut otomatis saat modal ditutup.
  - Daftar kartu Milestone di-memo: buka/tutup modal tidak lagi me-render ulang seluruh kartu.
  - Foto modal memakai `decoding="async"` + di-decode lebih awal saat tombol/polaroid di-hover atau fokus.

## Embed Social (X & TikTok) - penyebab utama freeze modal
- Console menunjukkan script TikTok (webmssdk, WebGPU, devicemotion) aktif terus di halaman. Iframe TikTok/X yang sudah dimuat
  tetap berjalan walau sudah di-scroll jauh, dan ikut membebani browser saat modal Milestone dibuka/ditutup.
- Kini iframe hanya dipasang saat section Social dekat layar dan dilepas saat jauh (ukuran kartu tetap, tidak ada loncatan layout).

## Modal Milestone - tahap 3
- Kunci scroll modal ini memakai `useScrollLockSoft` (hooks.js): tidak lagi mengubah `overflow` <html> dan tidak membaca `clientWidth`,
  sehingga tidak ada reflow seluruh halaman saat modal dibuka/ditutup.
- Penjedaan animasi latar memakai daftar selector tertarget (bukan `*`), supaya tidak memicu recalc style ke semua elemen.

## Tampilan HP - kartu Milestone
- Di layar <= 560px, polaroid kini berada di tengah kartu (sebelumnya menempel di kanan), sedikit diperbesar. Teks tetap rata kiri.

## Garis Milestone saat scroll ditarik (sentuh / drag scrollbar)
- Pembukaan garis merah sebelumnya mengubah `height` pembungkus tiap frame (memicu layout + repaint). Kini memakai transform:
  jendela digeser ke atas dan isi digeser ke bawah dengan jarak sama (`.ms-drawn` + `.ms-drawn-in`), hanya komposit GPU.
- Batas kecepatan pengikut dilonggarkan (3200 -> 40000 px/dtk) dan respons dirapatkan (10 -> 16), sehingga fling cepat tidak tertinggal lalu "mengejar" dengan patah-patah.

## Jejak Panggung
- Kartu setlist diperbesar (kolom min 176px -> 232px, judul 21px -> 25px). Di desktop jadi 4 kolom (8 setlist = 2 baris rata). HP tetap 2 kolom.
