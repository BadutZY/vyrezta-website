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
