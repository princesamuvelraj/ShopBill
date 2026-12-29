import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './premium.css';
import { applyTheme } from './themes.js';
applyTheme();
import { actions, getState } from './store.js';

// Electron on Windows loses keyboard focus after alert/confirm
for (const name of ['alert', 'confirm']) {
  const original = window[name].bind(window);
  window[name] = (message) => {
    const result = original(message);
    window.desktop?.refocus();
    return result;
  };
}

// Auto backup: at start and every 5 minutes (desktop app only)
function autoBackup() {
  if (getState().bills.length) window.desktop?.saveBackup(actions.exportBackup());
}
autoBackup();
setInterval(autoBackup, 5 * 60 * 1000);
window.addEventListener('beforeunload', autoBackup);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
