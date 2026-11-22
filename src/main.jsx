import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './common/styles/tokens.css';
import './common/styles/layout.css';
import './pages/home/css/sections.css';
import './common/styles/mobile-fast.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);