import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'row';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleTrigger = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'row' ? (
        <section className="mt-5 rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-[#DC2626] dark:bg-zinc-800 dark:text-rose-400">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Install Security+ Prep
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Add to your home screen for standalone full-screen study offline
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTrigger}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{isInstallable ? 'Install App' : 'Add to Home Screen'}</span>
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={handleTrigger}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isInstallable ? 'Install App' : 'Install on iOS'}</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl border border-rose-200/70 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Security+ Prep"
                  className="h-10 w-10 rounded-xl"
                />
                <h3
                  id="ios-install-title"
                  className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50"
                >
                  Install on iPhone / iPad
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowIOSGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-4 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-[#DC2626] dark:bg-rose-950 dark:text-rose-300">
                  1
                </span>
                <span>
                  Tap the <strong className="text-zinc-900 dark:text-white">Share</strong> icon{' '}
                  <Share className="inline h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" /> in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-[#DC2626] dark:bg-rose-950 dark:text-rose-300">
                  2
                </span>
                <span>
                  Scroll down and tap <strong className="text-zinc-900 dark:text-white">Add to Home Screen</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 min-h-[42px] w-full rounded-2xl bg-[#DC2626] py-2 text-sm font-bold text-white transition-colors hover:bg-red-700"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
