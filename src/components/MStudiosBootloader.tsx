import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BOOTLOADER_ASSET,
  BOOTLOADER_CONFIG,
  resolveBootloaderAssetUrl,
} from '../utils/defaults';
import { BootloaderFormat } from '../types/portal';

export const REPLAY_BOOTLOADER_EVENT = 'mstudios:replay-bootloader';
const SESSION_SEEN_KEY = 'ms_bootloader_seen';

export function triggerBootloaderReplay() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(REPLAY_BOOTLOADER_EVENT));
  }
}

export interface MStudiosBootloaderProps {
  ready?: boolean;
  enabled?: boolean;
  assetUrl?: string;
  format?: BootloaderFormat;
  durationMs?: number;
  fallbackTimeoutMs?: number;
  forceReplay?: boolean;
  onComplete?: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasSeenInSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeenInSession(): void {
  try {
    sessionStorage.setItem(SESSION_SEEN_KEY, '1');
  } catch {
    // Ignore storage unavailability
  }
}

export function MStudiosBootloader({
  ready = true,
  enabled = true,
  assetUrl = BOOTLOADER_CONFIG.assetPath,
  format = BOOTLOADER_CONFIG.format,
  durationMs = BOOTLOADER_CONFIG.durationMs,
  fallbackTimeoutMs = BOOTLOADER_CONFIG.fallbackTimeoutMs,
  forceReplay = false,
  onComplete,
}: MStudiosBootloaderProps) {
  const isAdminPath =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  const primaryAsset = resolveBootloaderAssetUrl(assetUrl);
  const [fallbackToDefault, setFallbackToDefault] = useState(false);
  const activeAsset = fallbackToDefault ? BOOTLOADER_ASSET : primaryAsset;

  const canPlayOnMount =
    enabled &&
    Boolean(activeAsset) &&
    !prefersReducedMotion() &&
    (forceReplay || (!isAdminPath && !hasSeenInSession()));

  const [phase, setPhase] = useState<'playing' | 'fading' | 'done'>(() =>
    canPlayOnMount ? 'playing' : 'done'
  );
  const [assetReady, setAssetReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const safetyTimerRef = useRef<number | null>(null);
  const imageTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (imageTimerRef.current !== null) {
      window.clearTimeout(imageTimerRef.current);
      imageTimerRef.current = null;
    }
  }, []);

  const finishSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    if (!forceReplay) markSeenInSession();
    setPhase('fading');
    window.setTimeout(() => {
      setPhase('done');
      onCompleteRef.current?.();
    }, 520);
  }, [clearTimers, forceReplay]);

  const skipImmediately = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    if (!forceReplay) markSeenInSession();
    setPhase('done');
    onCompleteRef.current?.();
  }, [clearTimers, forceReplay]);

  // Skip gracefully if reduced motion or already seen
  useEffect(() => {
    if (!canPlayOnMount && !completedRef.current && replayNonce === 0) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [canPlayOnMount, replayNonce]);

  // On-demand replay event from admin preview button
  useEffect(() => {
    if (forceReplay) return;
    const handleReplay = () => {
      if (prefersReducedMotion()) return;
      completedRef.current = false;
      setAssetReady(false);
      setNeedsManualPlay(false);
      setIsMuted(false);
      setPhase('playing');
      setReplayNonce((n) => n + 1);
    };
    window.addEventListener(REPLAY_BOOTLOADER_EVENT, handleReplay);
    return () => {
      window.removeEventListener(REPLAY_BOOTLOADER_EVENT, handleReplay);
    };
  }, [forceReplay]);

  // Fullscreen listener
  useEffect(() => {
    const handleFs = () => setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Lock background scrolling while bootloader is visible
  useEffect(() => {
    if (phase === 'playing' || phase === 'fading') {
      const prevHtml = document.documentElement.style.overflow;
      const prevBody = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = prevHtml;
        document.body.style.overflow = prevBody;
      };
    }
  }, [phase]);

  // Safety timeout & GIF/Lottie duration handling
  useEffect(() => {
    if (phase !== 'playing') return;
    clearTimers();

    if (format === 'lottie') {
      // Without a bundled Lottie player runtime, gracefully verify asset or skip cleanly
      let cancelled = false;
      fetch(activeAsset)
        .then((res) => {
          if (!res.ok) throw new Error('missing-lottie');
          return res.json();
        })
        .then(() => {
          if (cancelled) return;
          setAssetReady(true);
          imageTimerRef.current = window.setTimeout(() => {
            finishSequence();
          }, Math.max(800, durationMs));
        })
        .catch(() => {
          if (!cancelled) skipImmediately();
        });
      return () => {
        cancelled = true;
        clearTimers();
      };
    }

    if (format === 'gif' && ready) {
      imageTimerRef.current = window.setTimeout(() => {
        finishSequence();
      }, Math.max(800, durationMs));
    }

    const maxWait = Math.max(fallbackTimeoutMs, durationMs + 2500);
    safetyTimerRef.current = window.setTimeout(() => {
      finishSequence();
    }, maxWait);

    return () => clearTimers();
  }, [activeAsset, clearTimers, durationMs, fallbackTimeoutMs, finishSequence, format, phase, ready, replayNonce, skipImmediately]);

  const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (!el) return;
    el.muted = false;
    el.defaultMuted = false;
    el.volume = 1;
    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          // Autoplay with audio was blocked by browser policy; start muted and unmute on first interaction
          el.muted = true;
          setIsMuted(true);
          void el.play().catch(() => {
            setNeedsManualPlay(true);
          });
          const unmuteOnGesture = () => {
            if (videoRef.current) {
              videoRef.current.muted = false;
              videoRef.current.volume = 1;
              void videoRef.current.play().catch(() => {});
            }
            setIsMuted(false);
            setNeedsManualPlay(false);
            window.removeEventListener('pointerdown', unmuteOnGesture, true);
            window.removeEventListener('touchstart', unmuteOnGesture, true);
            window.removeEventListener('keydown', unmuteOnGesture, true);
          };
          window.addEventListener('pointerdown', unmuteOnGesture, { capture: true, once: true });
          window.addEventListener('touchstart', unmuteOnGesture, { capture: true, once: true });
          window.addEventListener('keydown', unmuteOnGesture, { capture: true, once: true });
        });
    }
  }, []);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.muted) {
      vid.muted = false;
      vid.volume = 1;
      void vid.play().catch(() => {});
      setIsMuted(false);
      setNeedsManualPlay(false);
    } else {
      vid.muted = true;
      setIsMuted(true);
    }
  };

  const handleToggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const target = containerRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeAsset || downloading) return;
    setDownloading(true);
    setDownloadSuccess(false);
    const ext = format === 'webm' ? 'webm' : format === 'gif' ? 'gif' : 'mp4';
    const filename = `m-studios-intro.${ext}`;

    try {
      const res = await fetch(activeAsset);
      if (!res.ok) throw new Error('fetch-failed');
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
      setDownloadSuccess(true);
      window.setTimeout(() => setDownloadSuccess(false), 2000);
    } catch {
      const a = document.createElement('a');
      a.href = activeAsset;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  const handleVideoLoadedMetadata = () => {
    setAssetReady(true);
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    clearTimers();
    safetyTimerRef.current = window.setTimeout(() => {
      finishSequence();
    }, Math.max(Math.ceil(vid.duration * 1000) + 1200, 4000));
  };

  if (phase === 'done') {
    return null;
  }

  const isVideo = format === 'mp4' || format === 'webm';

  const handleMediaError = () => {
    if (!fallbackToDefault && activeAsset !== BOOTLOADER_ASSET && isVideo) {
      setFallbackToDefault(true);
      setAssetReady(false);
      return;
    }
    skipImmediately();
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Intro Animation"
      className={`fixed inset-0 w-full h-dvh z-[9999] flex items-center justify-center bg-[#09090B] overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      {/* Top Controls */}
      <div className="absolute top-5 right-5 z-30 flex items-center gap-2">
        {assetReady && (format === 'mp4' || format === 'webm' || format === 'gif') && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            aria-label="Download Intro"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/95 text-[#161618] hover:bg-white text-xs font-medium shadow-lg transition-colors min-h-[38px]"
          >
            {downloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : downloadSuccess ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{downloadSuccess ? 'Saved' : 'Download'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={isBrowserFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/65 border border-white/25 text-white hover:bg-black/85 min-h-[38px] min-w-[38px]"
        >
          {isBrowserFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={skipImmediately}
          aria-label={forceReplay ? 'Close preview' : 'Skip intro'}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/65 border border-white/25 text-white text-xs font-medium backdrop-blur-md hover:bg-black/85 min-h-[38px]"
        >
          <X className="w-3.5 h-3.5" />
          <span>{forceReplay ? 'Close' : 'Skip'}</span>
        </button>
      </div>

      {/* Media Content */}
      {isVideo && (
        <video
          key={`${activeAsset}-${replayNonce}`}
          ref={setVideoRef}
          src={activeAsset}
          playsInline
          autoPlay
          muted={isMuted}
          preload="auto"
          controls={false}
          onLoadedMetadata={handleVideoLoadedMetadata}
          onEnded={finishSequence}
          onError={handleMediaError}
          className="w-full h-full max-w-full max-h-full object-contain"
        />
      )}

      {format === 'gif' && (
        <img
          key={`${activeAsset}-${replayNonce}`}
          src={activeAsset}
          alt="M Studios Intro"
          onLoad={() => setAssetReady(true)}
          onError={handleMediaError}
          className="w-full h-full max-w-full max-h-full object-contain"
        />
      )}

      {needsManualPlay && isVideo && (
        <button
          type="button"
          onClick={() => {
            const vid = videoRef.current;
            if (!vid) return;
            vid.muted = false;
            vid.volume = 1;
            setIsMuted(false);
            setNeedsManualPlay(false);
            void vid.play().catch(() => {});
          }}
          className="absolute inset-0 m-auto w-fit h-fit z-30 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/95 text-[#161618] text-sm font-medium shadow-xl"
        >
          <Play className="w-4 h-4 fill-[#161618]" />
          <span>Play Intro</span>
        </button>
      )}

      {isVideo && assetReady && (
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
          className="absolute bottom-6 right-5 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/65 border border-white/25 text-white text-xs font-medium backdrop-blur-md hover:bg-black/85 min-h-[38px]"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              <span>Sound On</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
