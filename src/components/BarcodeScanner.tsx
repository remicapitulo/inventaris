import React, { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, ImagePlus, ScanBarcode, SwitchCamera, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.CODE_93,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.DATA_MATRIX,
];

interface BarcodeScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (decodedText: string) => void;
  title?: string;
}

export const BarcodeScannerDialog = ({
  open,
  onOpenChange,
  onScan,
  title = 'Scan Barcode Barang',
}: BarcodeScannerDialogProps) => {
  const rawId = useId();
  const readerId = `barcode-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  useEffect(() => {
    if (!open) return;

    handledRef.current = false;
    setError(null);
    setStarting(true);

    let cancelled = false;

    const stopScanner = async (instance: Html5Qrcode | null) => {
      if (!instance) return;
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {
        // Ignore stop errors if stream was already released.
      }
      try {
        instance.clear();
      } catch {
        // Ignore clear errors during unmount.
      }
    };

    const startScanner = async () => {
      // Wait one tick so Dialog portal mounts the reader container into the DOM.
      await new Promise((resolve) => setTimeout(resolve, 120));
      if (cancelled) return;

      const container = document.getElementById(readerId);
      if (!container) return;

      try {
        const html5QrCode = new Html5Qrcode(readerId, {
          formatsToSupport: SUPPORTED_FORMATS,
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode },
          {
            fps: 10,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
              const width = Math.min(Math.floor(viewfinderWidth * 0.82), 320);
              const height = Math.min(Math.floor(viewfinderHeight * 0.55), 190);
              return { width: Math.max(width, 160), height: Math.max(height, 120) };
            },
            aspectRatio: 1.333334,
          },
          (decodedText) => {
            if (handledRef.current || cancelled) return;
            const cleaned = decodedText.trim();
            if (!cleaned) return;
            handledRef.current = true;
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate(70);
            }
            void stopScanner(html5QrCode).finally(() => {
              scannerRef.current = null;
              onScan(cleaned);
              onOpenChange(false);
            });
          },
          () => {
            // Frame had no readable barcode; keep scanning silently.
          }
        );

        if (!cancelled) {
          setStarting(false);
        }
      } catch (err) {
        if (!cancelled) {
          setStarting(false);
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied')) {
            setError('Izin kamera ditolak. Aktifkan izin kamera pada browser lalu coba lagi.');
          } else if (msg.toLowerCase().includes('notfound') || msg.toLowerCase().includes('no camera')) {
            setError('Kamera tidak ditemukan pada perangkat ini. Anda bisa memilih foto barcode.');
          } else {
            setError(
              'Tidak dapat membuka kamera. Pastikan halaman dibuka melalui HTTPS dan kamera tidak sedang dipakai aplikasi lain.'
            );
          }
        }
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      const instance = scannerRef.current;
      scannerRef.current = null;
      void stopScanner(instance);
    };
  }, [open, facingMode, readerId, onScan, onOpenChange]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    const activeScanner = scannerRef.current;
    try {
      if (activeScanner && activeScanner.isScanning) {
        await activeScanner.stop();
      }
      const scannerForFile =
        activeScanner ??
        new Html5Qrcode(readerId, {
          formatsToSupport: SUPPORTED_FORMATS,
          verbose: false,
        });
      const result = await scannerForFile.scanFile(file, false);
      const cleaned = result.trim();
      if (cleaned) {
        scannerForFile.clear();
        scannerRef.current = null;
        onScan(cleaned);
        onOpenChange(false);
      }
    } catch {
      setError('Barcode tidak terbaca dari foto. Pastikan gambar jelas, terang, dan tidak buram.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[94vw] p-4 sm:p-6">
        <DialogHeader className="pr-6">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Camera className="w-5 h-5 text-blue-600" />
            <span>{title}</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Arahkan kamera HP ke barcode atau QR code barang.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-gray-900 min-h-[240px] flex items-center justify-center">
            <div id={readerId} className="w-full" />
            {starting && !error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/80 text-white text-sm gap-2">
                <div className="loading-spinner border-white/30 border-t-white" />
                <span>Membuka kamera...</span>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/95 text-white p-5 text-center gap-2">
                <Camera className="w-8 h-8 text-red-400" />
                <p className="text-xs sm:text-sm leading-relaxed text-gray-200">{error}</p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => void handleFileChange(e)}
          />

          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
              className="flex-1 text-xs sm:text-sm"
            >
              <SwitchCamera className="w-4 h-4 mr-1.5" />
              Ganti Kamera
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 text-xs sm:text-sm"
            >
              <ImagePlus className="w-4 h-4 mr-1.5" />
              Pilih Foto
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-gray-600"
            >
              <X className="w-4 h-4 mr-1" />
              Tutup
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface BarcodeScanButtonProps {
  onScan: (decodedText: string) => void;
  disabled?: boolean;
  title?: string;
  className?: string;
  iconOnly?: boolean;
}

export const BarcodeScanButton = ({
  onScan,
  disabled = false,
  title = 'Scan Barcode dengan Kamera',
  className,
  iconOnly = true,
}: BarcodeScanButtonProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        title={title}
        aria-label={title}
        className={cn(
          iconOnly
            ? 'inline-flex items-center justify-center rounded-md p-1.5 text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-colors disabled:opacity-40 disabled:pointer-events-none'
            : 'inline-flex items-center justify-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-40 disabled:pointer-events-none',
          className
        )}
      >
        <ScanBarcode className="w-4 h-4" />
        {!iconOnly && <span>Scan</span>}
      </button>
      {open && (
        <BarcodeScannerDialog open={open} onOpenChange={setOpen} onScan={onScan} title={title} />
      )}
    </>
  );
};
