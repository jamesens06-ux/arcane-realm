import { useEffect, useState } from 'react';

export default function UpdateBanner() {
  const [state, setState] = useState(null); // null | 'available' | 'downloading' | 'ready'
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.onUpdateAvailable(() => setState('available'));
    window.electronAPI.onDownloadProgress((p) => {
      setState('downloading');
      setProgress(Math.round(p.percent));
    });
    window.electronAPI.onUpdateDownloaded(() => setState('ready'));
  }, []);

  if (!state) return null;

  return (
    <div className="update-banner">
      {state === 'available' && <span>⬇️ Update wird heruntergeladen…</span>}
      {state === 'downloading' && <span>⬇️ Update: {progress}%</span>}
      {state === 'ready' && (
        <>
          <span>✅ Update bereit!</span>
          <button className="update-install-btn" onClick={() => window.electronAPI.installUpdate()}>
            Jetzt installieren & neu starten
          </button>
        </>
      )}
    </div>
  );
}
