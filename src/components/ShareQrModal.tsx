import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

interface ShareQrModalProps {
  open: boolean;
  onClose: () => void;
  publicUrl: string;
  businessName: string;
}

export function ShareQrModal({
  open,
  onClose,
  publicUrl,
  businessName,
}: ShareQrModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      publicUrl,
      {
        width: 240,
        margin: 2,
        color: {
          dark: '#2D241C',
          light: '#FFFFFF',
        },
      },
      (err) => {
        if (err) console.error('QR generation failed:', err);
      }
    );
  }, [open, publicUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const handleDownloadQr = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'm-studios-portal-qr.png';
    a.click();
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: businessName,
          text: 'Open the M Studios Portal to view event photos and videos.',
          url: publicUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-6"
      style={{ backgroundColor: 'var(--theme-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Share M Studios Portal"
      onClick={onClose}
    >
      <GlassCard
        opacity={96}
        blur={26}
        radius={28}
        className="w-full sm:max-w-md p-6 sm:p-7 rounded-b-none sm:rounded-b-[28px] pb-safe"
        style={{ backgroundColor: 'var(--theme-surface-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="font-brand-serif text-[28px] font-semibold text-[var(--theme-text)] leading-tight">
              Share This Page
            </h2>
            <p className="text-[15px] text-[var(--theme-text-muted)] mt-0.5">
              Scan the code or copy the link to share with family
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--theme-text)] bg-[var(--theme-accent-soft)] hover:opacity-85 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center py-5 px-4 rounded-2xl bg-white border border-[var(--theme-border)] mb-5">
          <canvas ref={canvasRef} className="rounded-xl" />
          <p className="mt-3 text-[13px] text-[#4A3C2C] break-all text-center max-w-full">
            {publicUrl}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <GlassButton variant="secondary" onClick={handleCopy} className="w-full">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </GlassButton>
          <GlassButton variant="secondary" onClick={handleDownloadQr} className="w-full">
            <Download className="w-4 h-4" />
            <span>Save QR</span>
          </GlassButton>
          <GlassButton variant="primary" onClick={handleNativeShare} className="w-full">
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
