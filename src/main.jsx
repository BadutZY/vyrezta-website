import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
/* Hanya CSS yang dibutuhkan beranda (+ kalender Jadwal yang tampil di beranda).
   CSS halaman lain ada di src/common/styles/pages.js dan dimuat saat halaman itu dibuka;
   CSS chat dimuat bersama widget chat (lihat src/App.jsx). */
import './common/styles/tokens.css';
import './common/styles/layout.css';
import './pages/home/css/sections.css';
import './pages/schedule/schedule/css/schedule.css';
import './common/styles/mobile-fast.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);