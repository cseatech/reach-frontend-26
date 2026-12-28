import React, { useEffect, useRef } from 'react';
import { QrCode, X } from 'lucide-react';

interface QrScannerModalProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<any>(null);
  const elementId = 'qr-scanner-region';

  useEffect(() => {
    let scanner: any;
    let stopped = false;

    import('html5-qrcode').then(({ Html5Qrcode }) => {
      scanner = new Html5Qrcode(elementId);
      scannerRef.current = scanner;
      scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText: string) => {
            if (stopped) return;
            stopped = true;
            const trimmed = decodedText.trim();
            scanner.stop()
              .catch()
              .finally(() => {
                onScan(trimmed);
                onClose();
              });
          },
          undefined
        )
        .catch();
    });

    return () => {
      if (!stopped && scannerRef.current) {
        stopped = true;
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040506] p-4">
      <div className="bg-[#050607] border border-neutral-500 w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#262626] pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-white" />
            <span className="font-admin font-bold text-white text-sm uppercase tracking-wider">Scan QR Code</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close scanner modal"
            className="min-h-11 min-w-11 inline-flex items-center justify-center border border-red-500/40 bg-red-950/20 hover:bg-red-600 hover:border-red-400 text-red-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] font-admin text-neutral-400 text-center">
          Point at the student's CSEA QR code
        </p>

        <div
          id={elementId}
          className="w-full overflow-hidden bg-[#000000] border border-[#404040]"
          style={{ minHeight: '260px' }}
        />

        <button
          onClick={onClose}
          className="w-full min-h-11 py-2.5 bg-red-950/20 border border-red-500/40 text-xs font-admin font-bold uppercase tracking-wider text-red-300 hover:border-red-400 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
        >
          CANCEL
        </button>
      </div>
    </div>
  );
};
