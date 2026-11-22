/* ============================================================
   CSS semua halaman selain beranda.
   Dulu semuanya diimpor di main.jsx sehingga HP harus mengunduh ±425 KB CSS (mayoritas tidak terpakai di beranda)
   sebelum bisa menampilkan apa pun. Kini beranda hanya memuat tokens + layout + sections + schedule,
   sedangkan file ini baru dimuat saat pengunjung membuka halaman lain (lihat PAGES di src/App.jsx).
   URUTAN impor di bawah sama dengan urutan lama di main.jsx supaya prioritas CSS tidak berubah.
   ============================================================ */
import '../../pages/about/kimmy/css/about.css';
import '../../pages/about/vyrezta/css/vyrezta.css';
import '../../pages/project/pinnacle/css/pinnacle.css';
import '../../pages/project/saisho/css/saisho.css';
import '../../pages/project/vishalarasa/css/vishalarasa.css';
import '../../pages/project/aurora/css/aurora.css';
import '../../pages/project/nalura/css/nalura.css';
import './photo-modal.css';
import '../../pages/gallery/css/gallery.css';
import '../../pages/merchandise/feed-me/css/merch.css';
import '../../pages/merchandise/stay-alive/css/stayalive.css';
import '../../pages/merchandise/birthday/css/birthday.css';
import '../../pages/join/css/join.css';
import '../../pages/schedule/streaming/css/streaming.css';
import '../../pages/schedule/news/css/news.css';