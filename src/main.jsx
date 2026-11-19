import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './common/styles/tokens.css';
import './common/styles/layout.css';
import './pages/home/css/sections.css';
import './pages/about/kimmy/css/about.css';
import './pages/about/vyrezta/css/vyrezta.css';
import './pages/project/pinnacle/css/pinnacle.css';
import './pages/project/saisho/css/saisho.css';
import './pages/project/vishalarasa/css/vishalarasa.css';
import './pages/project/aurora/css/aurora.css';
import './pages/project/nalura/css/nalura.css';
import './common/styles/photo-modal.css';
import './pages/gallery/css/gallery.css';
import './pages/merchandise/feed-me/css/merch.css';
import './pages/merchandise/stay-alive/css/stayalive.css';
import './pages/merchandise/birthday/css/birthday.css';
import './pages/join/css/join.css';
import './pages/schedule/schedule/css/schedule.css';
import './pages/schedule/streaming/css/streaming.css';
import './pages/schedule/news/css/news.css';
import './common/chat/chat.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
