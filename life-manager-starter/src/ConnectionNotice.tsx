import { useEffect, useState } from 'react';

/** Connectivity hint only: navigator.onLine cannot prove Firebase is reachable. */
export function ConnectionNotice() {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine);
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    return () => {
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
    };
  }, []);
  if (online) return null;
  return <div className="connection-notice" role="status" aria-live="polite">
    You appear to be offline. Changes cannot be confirmed as saved. Keep this page open and retry when connected.
  </div>;
}
