import React, { useEffect, useRef, useState } from 'react';
import { MStudiosMonogram } from './MStudiosMonogram';

interface StudioLoaderProps {
  brandTitle?: string;
  logoUrl?: string;
  onComplete: () => void;
}

/**
 * Refined, lightweight loading screen with zero auto-playing audio or video.
 * Fades out smoothly in under one second and respects prefers-reduced-motion.
 */
export function StudioLoader({
  brandTitle = 'M Studios',
  logoUrl,
  onComplete,
}: StudioLoaderProps) {
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const showMs = prefersReduced ? 180 : 650;
    const fadeMs = prefersReduced ? 120 : 280;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, showMs);

    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, showMs + fadeMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brandTitle}`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 ms-theme-canvas transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="w-20 h-20 rounded-full p-1 bg-[var(--theme-surface-strong)] border border-[var(--theme-border-strong)] shadow-[var(--theme-shadow)]">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${brandTitle} logo`}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <MStudiosMonogram className="w-full h-full rounded-full" />
          )}
        </div>

        <div className="space-y-1.5">
          <div className="font-brand-serif text-[2rem] font-semibold text-[var(--theme-text)] tracking-[0.04em]">
            {brandTitle}
          </div>
          <p className="text-[14px] tracking-[0.16em] uppercase text-[var(--theme-text-muted)]">
            Preparing your gallery
          </p>
        </div>

        <div
          className="w-44 h-[3px] rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--theme-border)' }}
          aria-hidden="true"
        >
          <div
            className="w-1/2 h-full rounded-full ms-loader-bar"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          />
        </div>
      </div>
    </div>
  );
}
