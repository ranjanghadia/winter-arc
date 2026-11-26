import React from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { WifiOff, CheckCircle2 } from 'lucide-react';

export const NetworkStatusBanner: React.FC = () => {
  const { isOnline, showReconnectedBanner } = useOnlineStatus();

  // If online and not newly reconnected, render nothing
  if (isOnline && !showReconnectedBanner) {
    return null;
  }

  // When offline
  if (!isOnline) {
    return (
      <aside
        aria-label="Network status"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2 rounded-full bg-rose-950/90 text-rose-200 border border-rose-500/40 shadow-[0_4px_20px_rgba(244,63,94,0.3)] backdrop-blur-md text-xs font-semibold animate-pulse max-w-[90vw]"
      >
        <span className="flex h-2.5 w-2.5 relative shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
        </span>
        <WifiOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        <span className="truncate">Offline — Cached data is available</span>
      </aside>
    );
  }

  // When reconnected back online
  if (showReconnectedBanner) {
    return (
      <aside
        aria-label="Network status"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/90 text-emerald-200 border border-emerald-500/40 shadow-[0_4px_20px_rgba(16,185,129,0.3)] backdrop-blur-md text-xs font-semibold animate-fade-in max-w-[90vw]"
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Back online ✓</span>
      </aside>
    );
  }

  return null;
};
