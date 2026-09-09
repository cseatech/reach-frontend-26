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
                            .catch((err: any) => console.error('QR stop error', err))
                            .finally(() => {
                                onScan(trimmed);
                                onClose();
                            });
                    },
                    undefined
                )
                .catch((err: any) => console.error('QR start error', err));
        });

        return () => {
            if (!stopped && scannerRef.current) {
                stopped = true;
                scannerRef.current.stop().catch(() => {});
            }
        };
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="aquatic-card rounded-3xl border border-cyan-500/40 shadow-[0_0_60px_rgba(0,240,255,0.2)] w-full max-w-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-cyan-400" />
                        <span className="font-outfit font-bold text-white text-sm uppercase tracking-wide">Scan QR Code</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg hover:bg-cyan-900/60 text-slate-400 hover:text-white transition-all cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <p className="text-[11px] font-mono text-slate-400 text-center">
                    Point at the student's CSEA QR code
                </p>

                <div
                    id={elementId}
                    className="w-full rounded-2xl overflow-hidden bg-black border border-cyan-500/30"
                    style={{ minHeight: '260px' }}
                />

                <button
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-cyan-950 border border-cyan-500/30 text-xs font-outfit font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                    CANCEL
                </button>
            </div>
        </div>
    );
};
