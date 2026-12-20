import React, { useState } from 'react';
import { Download, Share, X, MonitorSmartphone } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const DISMISS_KEY = 'siminsa_pwa_badge_dismissed';

export const PWAInstallBadge: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isAuthenticated } = useAuth();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors in private browsing.
    }
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  };

  // Keep above mobile bottom navigation bar when logged in.
  const positionClass = isAuthenticated
    ? 'bottom-20 right-3 md:bottom-5 md:right-5'
    : 'bottom-4 right-3 sm:bottom-5 sm:right-5';

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className={`fixed z-40 flex items-center gap-2 no-print max-w-[calc(100vw-1.5rem)] ${positionClass}`}
        >
          <div className="flex items-center gap-2.5 rounded-full bg-slate-900/95 text-white border border-amber-400/75 shadow-2xl px-2.5 py-2 backdrop-blur-md">
            <img
              src="/pwa-192x192.png"
              alt="SIMINSA"
              className="w-7 h-7 rounded-lg object-cover shrink-0"
            />
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap tracking-tight">
              Install Aplikasi Inventaris
            </span>
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-bold text-xs px-3 py-1.5 transition shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup pemberitahuan install"
            title="Tutup"
            className="w-8 h-8 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-white/20 shadow-lg flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </AnimatePresence>

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-sm w-[92vw]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              {isIOS ? (
                <Share className="w-5 h-5 text-blue-600" />
              ) : (
                <MonitorSmartphone className="w-5 h-5 text-blue-600" />
              )}
              <span>Install Aplikasi SIMINSA</span>
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {isIOS
                ? 'Pasang SIMINSA ke layar utama iPhone / iPad Anda:'
                : 'Pasang SIMINSA agar bisa dibuka seperti aplikasi di HP atau Desktop:'}
            </DialogDescription>
          </DialogHeader>

          {isIOS ? (
            <ol className="space-y-2 text-sm text-gray-700 list-decimal pl-5">
              <li>
                Ketuk tombol <strong>Share</strong> (ikon kotak dengan panah ke atas) di Safari.
              </li>
              <li>
                Gulir ke bawah lalu pilih <strong>Add to Home Screen / Tambah ke Layar Utama</strong>.
              </li>
              <li>
                Ketuk <strong>Add / Tambah</strong> di pojok kanan atas.
              </li>
            </ol>
          ) : (
            <div className="space-y-2.5 text-sm text-gray-700">
              <p>
                <strong>Di Desktop (Chrome / Edge):</strong> Klik ikon{' '}
                <strong>Install</strong> di sisi kanan address bar browser, lalu pilih{' '}
                <strong>Install</strong>.
              </p>
              <p>
                <strong>Di HP Android (Chrome):</strong> Ketuk menu titik tiga (⋮) di pojok kanan
                atas, lalu pilih <strong>Install app / Tambahkan ke layar utama</strong>.
              </p>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button type="button" onClick={() => setGuideOpen(false)} className="btn-primary">
              Mengerti
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
