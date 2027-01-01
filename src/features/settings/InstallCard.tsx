import { Download } from 'lucide-react';
import { Card } from '@/components/Card';
import { useInstallPrompt } from '@/lib/pwa/useInstallPrompt';

/** Install Daycraft as an app. Shows the right steps for browsers without an install button. */
export function InstallCard() {
  const { canInstall, installed, install } = useInstallPrompt();
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <Card title="App">
      {installed ? (
        <p className="settings-note">
          Daycraft is installed. It opens from your home screen and works offline.
        </p>
      ) : canInstall ? (
        <>
          <p className="settings-note">
            Install Daycraft to open it like an app, full screen and offline.
          </p>
          <button type="button" className="btn" onClick={() => void install()}>
            <Download size={18} aria-hidden /> Install Daycraft
          </button>
        </>
      ) : (
        <p className="settings-note">
          {ios
            ? 'To install on iPhone: tap Share in Safari, then “Add to Home Screen”.'
            : 'To install: open the browser menu and choose “Install app” or “Add to Home screen”.'}
        </p>
      )}
    </Card>
  );
}
