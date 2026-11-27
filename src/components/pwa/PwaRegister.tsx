'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaRegister() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  if (!installEvent || dismissed) return null;

  const handleInstall = async () => {
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  return (
    <div className="fixed bottom-3 right-3 z-40 flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#102A20]/95 border border-[#10B981]/50 shadow-2xl backdrop-blur-md">
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981] hover:brightness-110"
      >
        <Download className="w-3.5 h-3.5" />
        Install PattiBank App
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss install prompt"
        className="p-0.5 text-[#94A3B8] hover:text-[#F8FAFC]"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
