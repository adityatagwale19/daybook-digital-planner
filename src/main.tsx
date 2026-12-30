import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { App } from './App';
import { registerServiceWorker } from './lib/pwa/registerServiceWorker';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root was not found in index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();

// Coming back from a sign-in or password-reset email: open Settings, where the account card finishes it.
if (
  /[?&](code|error_description)=/.test(location.search) &&
  !location.hash.startsWith('#/settings')
) {
  location.hash = '#/settings';
}
