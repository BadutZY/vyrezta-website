import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/tokens.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/about.css';
import './styles/vyrezta.css';
import './styles/project.css';
import './styles/gallery.css';
import './styles/merch.css';
import './styles/stayalive.css';
import './styles/birthday.css';
import './styles/join.css';
import './styles/schedule.css';
import './styles/streaming.css';
import './styles/news.css';
import './styles/chat.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
