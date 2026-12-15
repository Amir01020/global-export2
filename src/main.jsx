import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/onest';
import 'lenis/dist/lenis.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/mobile.css';
import { boot } from './lib/boot';
import App from './App.jsx';

boot();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
