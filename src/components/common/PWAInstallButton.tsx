import React, { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Download, Share2, PlusSquare, X } from 'lucide-react';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'prominent' | 'compact' | 'subtle';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If running in standalone mode already, do not show install prompt
  if (isInstalled) {
    return null;
  }

  // Chromium, Android, Windows, Mac Desktop flow
  if (isInstallable) {
    if (variant === 'prominent') {
      return (
        <button
          onClick={install}
          type="button"
          className={`group flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-all transform active:scale-95 min-h-[44px] ${className}`}
        >
          <Download className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
          <span>Install Winter Arc App</span>
        </button>
      );
    }

    if (variant === 'subtle') {
      return (
        <button
          onClick={install}
          type="button"
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 border border-cyan-500/20 transition-all min-h-[44px] ${className}`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Install PWA</span>
        </button>
      );
    }

    // Default compact
    return (
      <button
        onClick={install}
        type="button"
        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 text-xs font-semibold shadow-[0_0_12px_rgba(34,211,238,0.15)] transition-all active:scale-95 min-h-[44px] ${className}`}
      >
        <Download className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  // iOS Safari flow (WebKit does not support beforeinstallprompt)
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          type="button"
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white text-xs font-medium transition-all active:scale-95 min-h-[44px] ${className}`}
        >
          <Share2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Install on iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <div className="w-full max-w-sm rounded-2xl bg-[#090e1a] border border-cyan-500/30 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                    <Download className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-white">Install on iOS</h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <p className="text-slate-400">
                  Follow two simple steps in Safari to add Winter Arc to your home screen:
                </p>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                  <div className="w-6 h-6 rounded-md bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 font-bold font-mono">
                    1
                  </div>
                  <div>
                    Tap the <strong className="text-cyan-300 inline-flex items-center gap-1">Share <Share2 className="w-3 h-3 inline" /></strong> icon in Safari’s bottom toolbar.
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                  <div className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 font-bold font-mono">
                    2
                  </div>
                  <div>
                    Scroll down and select <strong className="text-cyan-300 inline-flex items-center gap-1">Add to Home Screen <PlusSquare className="w-3 h-3 inline" /></strong>.
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
