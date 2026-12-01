import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Shield,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BOOTLOADER_CONFIG } from '../utils/defaults';
import { BootloaderFormat } from '../types/portal';
import { useContentProtection } from '../utils/useContentProtection';

export const REPLAY_BOOTLOADER_EVENT = 'mstudios:replay-bootloader';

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
  // Check if we are currently inside the admin panel
  const isAdminPath =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  // Should the bootloader run? Only if enabled and not currently editing in admin (unless previewing)
  const shouldRun = enabled && (forceReplay || !isAdminPath);

  const [phase, setPhase] = useState<'playing' | 'fading' | 'done'>(() => {
    return shouldRun ? 'playing' : 'done';
  });

  const { warningMessage, isWindowObscured } = useContentProtection(
    phase === 'playing' || phase === 'fading'
  );

  const [isMuted, setIsMuted] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const activeAsset =
    (assetUrl || '').trim() ||
    '/assets/aistudio/gemini_generated_video_3bc53f9e_8522c330.mp4';

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleBrowserFullscreen = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const target = containerRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        } else if ((target as unknown as { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen) {
          await (target as unknown as { webkitRequestFullscreen: () => Promise<void> }).webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Fullscreen toggle failed:', err);
    }
  };

  const handleDownloadVideo = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!activeAsset || downloading) return;
    setDownloading(true);
    setDownloadSuccess(false);
    const filename = `mstudios_cinematic_intro_${Date.now()}.mp4`;

    try {
      const res = await fetch(activeAsset);
      if (!res.ok) throw new Error('Fetch failed');
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(objectUrl);
      setDownloadSuccess(true);
      window.setTimeout(() => setDownloadSuccess(false), 2400);
    } catch {
      try {
        const anchor = document.createElement('a');
        anchor.href = activeAsset;
        anchor.download = filename;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        setDownloadSuccess(true);
        window.setTimeout(() => setDownloadSuccess(false), 2400);
      } catch {
        window.open(activeAsset, '_blank');
      }
    } finally {
      setDownloading(false);
    }
  };

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearSafetyTimer();
    setPhase('fading');
    window.setTimeout(() => {
      setPhase('done');
      onComplete?.();
    }, 550);
  }, [clearSafetyTimer, onComplete]);

  const skipImmediately = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearSafetyTimer();
    setPhase('done');
    onComplete?.();
  }, [clearSafetyTimer, onComplete]);

  // Support on-demand replay from Admin Preview buttons with sound on
  useEffect(() => {
    if (forceReplay) return;
    const handleReplay = () => {
      completedRef.current = false;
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

  // Lock background scrolling while bootloader plays so nothing peeks or scrolls behind
  useEffect(() => {
    if (phase === 'playing' || phase === 'fading') {
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }
  }, [phase]);

  // Safety fallback timer so visitors never get stuck if a video stalls
  useEffect(() => {
    if (!shouldRun || phase === 'done') return;

    clearSafetyTimer();
    const timeout = Math.max(fallbackTimeoutMs, durationMs + 2500);
    safetyTimerRef.current = window.setTimeout(() => {
      finishSequence();
    }, timeout);

    return () => {
      clearSafetyTimer();
    };
  }, [clearSafetyTimer, durationMs, fallbackTimeoutMs, finishSequence, phase, replayNonce, shouldRun]);

  // Direct video element setup with sound always on
  const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el) {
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
            // If browser autoplay policy requires an initial gesture before unmuted audio,
            // play video and unmute instantly on the very first touch/click anywhere on the screen
            el.muted = true;
            void el.play().catch(() => {
              setNeedsManualPlay(true);
            });
            const enableAudioOnFirstGesture = () => {
              if (el) {
                el.muted = false;
                el.volume = 1;
                void el.play().catch(() => {});
              }
              setIsMuted(false);
              setNeedsManualPlay(false);
              window.removeEventListener('pointerdown', enableAudioOnFirstGesture, true);
              window.removeEventListener('touchstart', enableAudioOnFirstGesture, true);
              window.removeEventListener('click', enableAudioOnFirstGesture, true);
              window.removeEventListener('keydown', enableAudioOnFirstGesture, true);
            };
            window.addEventListener('pointerdown', enableAudioOnFirstGesture, { capture: true, once: true });
            window.addEventListener('touchstart', enableAudioOnFirstGesture, { capture: true, once: true });
            window.addEventListener('click', enableAudioOnFirstGesture, { capture: true, once: true });
            window.addEventListener('keydown', enableAudioOnFirstGesture, { capture: true, once: true });
          });
      }
    }
  }, []);

  const handleToggleSound = (e?: React.MouseEvent) => {
    e?.stopPropagation();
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

  const handleTapScreen = () => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = false;
    vid.volume = 1;
    setIsMuted(false);
    setNeedsManualPlay(false);
    void vid.play().catch(() => {});
  };

  const handleVideoLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const neededMs = Math.ceil(vid.duration * 1000) + 1200;
    clearSafetyTimer();
    safetyTimerRef.current = window.setTimeout(() => {
      finishSequence();
    }, Math.max(neededMs, 6000));
  };

  if (!shouldRun || phase === 'done') {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Opening Video"
      onClick={handleTapScreen}
      onContextMenu={(e) => e.preventDefault()}
      className={`fixed inset-0 w-full h-dvh z-[9999] flex items-center justify-center bg-[#0B0D0E] overflow-hidden select-none ms-shield-protected transition-opacity duration-500 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {/* Warning notification banner for screenshot / context-menu attempts */}
        {warningMessage && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 max-w-[90vw] px-4 py-2.5 rounded-full bg-black/85 border border-amber-500/40 text-amber-200 text-xs font-medium shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in zoom-in-95">
            <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-center">{warningMessage}</span>
          </div>
        )}

        {/* Top Control Bar with Download & Fullscreen */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute top-5 right-5 z-30 flex items-center gap-2"
        >
          {/* Download Video Button */}
          <button
            type="button"
            onClick={handleDownloadVideo}
            disabled={downloading}
            aria-label="Download Intro Video"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#09090B] hover:bg-white/90 text-xs font-semibold shadow-lg transition-all active:scale-95 min-h-[38px]"
          >
            {downloading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#09090B]" />
                <span>Saving...</span>
              </>
            ) : downloadSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[#09090B]" />
                <span>Download</span>
              </>
            )}
          </button>

          {/* Browser Fullscreen Toggle Button */}
          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            aria-label={isBrowserFullscreen ? 'Exit Browser Fullscreen' : 'Browser Fullscreen'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white hover:bg-black/90 shadow-lg transition-transform active:scale-95 min-h-[38px] min-w-[38px]"
            title={isBrowserFullscreen ? 'Exit Browser Fullscreen' : 'Browser Fullscreen'}
          >
            {isBrowserFullscreen ? (
              <Minimize2 className="w-4 h-4 text-white" />
            ) : (
              <Maximize2 className="w-4 h-4 text-white" />
            )}
          </button>

          {/* Skip / Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              skipImmediately();
            }}
            aria-label={forceReplay ? 'Close bootloader preview' : 'Skip intro video'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/70 border border-white/25 text-white text-xs font-medium backdrop-blur-md hover:bg-black/90 min-h-[38px] shadow-lg transition-transform active:scale-95"
          >
            <X className="w-3.5 h-3.5" />
            <span>{forceReplay ? 'Close Preview' : 'Skip Intro'}</span>
          </button>
        </div>

        {/* Video Player */}
        <video
          key={`${activeAsset}-${replayNonce}`}
          ref={setVideoRef}
          playsInline
          autoPlay
          muted={isMuted}
          preload="auto"
          controls={false}
          controlsList="nodownload nofullscreen noremoteplayback"
          disablePictureInPicture
          onLoadedMetadata={handleVideoLoadedMetadata}
          onEnded={finishSequence}
          onContextMenu={(e) => e.preventDefault()}
          className={`w-full h-full max-w-full max-h-full object-contain pointer-events-none transition-all duration-300 ${
            isWindowObscured ? 'blur-2xl opacity-10 scale-95' : 'blur-0 opacity-100 scale-100'
          }`}
        >
          <source src={activeAsset} type="video/mp4" />
          <source src="/assets/aistudio/gemini_generated_video_3bc53f9e_8522c330.mp4" type="video/mp4" />
          <source src="/uploads/bootloader/1796154645577_gemini_generated_video_3bc53f9e.mp4" type="video/mp4" />
        </video>

        {/* Anti-Screen Capture / Snipping Tool Privacy Veil */}
        {isWindowObscured && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0D0E]/95 backdrop-blur-xl text-center p-6 space-y-3 pointer-events-none">
            <div className="w-14 h-14 rounded-full border border-amber-500/30 bg-amber-500/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-amber-400" />
            </div>
            <p className="font-brand-serif text-xl font-medium text-white tracking-wide">
              M STUDIOS · PROTECTED MEDIA
            </p>
            <p className="text-xs text-white/60 max-w-[32ch]">
              Screen capture and recording are disabled for client photography and film.
            </p>
          </div>
        )}

        {/* Transparent Interactive DRM Guard Shield (Blocks right-click, inspection & video drag) */}
        <div
          className="absolute inset-0 z-10 pointer-events-auto"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        />

        {/* Subtle Ambient Studio Protection Watermark */}
        <div
          aria-hidden="true"
          className="absolute bottom-5 left-5 z-20 pointer-events-none select-none opacity-40 text-[10px] tracking-[0.22em] text-white/50 font-ui-sans uppercase"
        >
          M Studios Protected
        </div>

        {/* Tap to Play centered fallback if browser blocked autoplay */}
        {needsManualPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleTapScreen();
            }}
            className="absolute inset-0 m-auto w-fit h-fit z-30 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white/20 border border-white/40 text-white text-sm font-medium backdrop-blur-xl hover:bg-white/30 shadow-2xl transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Tap to Play Video</span>
          </button>
        )}

        {/* Sound Toggle Pill */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Enable video sound' : 'Mute video sound'}
          className="absolute bottom-6 right-5 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/70 border border-white/25 text-white text-xs font-medium backdrop-blur-md min-h-[42px] shadow-lg hover:bg-black/90 transition-transform active:scale-95"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-white/90" />
              <span>Tap for Sound</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
