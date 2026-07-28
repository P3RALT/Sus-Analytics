// ==============================================================================
// ARQUIVO: src/main.tsx
// ==============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // <-- ESSENCIAL: Isso aqui faz o Tailwind funcionar!
import App from './App';
import 'leaflet/dist/leaflet.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);