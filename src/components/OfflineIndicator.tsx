import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-zinc-900/95 px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-white/10 dark:bg-zinc-800"
    >
      <WifiOff className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
      <span>Offline Mode — Study data cached locally</span>
    </div>
  );
};
