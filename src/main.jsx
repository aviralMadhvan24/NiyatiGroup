import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// After a new deploy, an old open tab asks for files that are gone: reload once.
window.addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('reloaded-for') === window.location.pathname) return;
  sessionStorage.setItem('reloaded-for', window.location.pathname);
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
