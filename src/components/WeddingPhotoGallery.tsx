import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { WeddingPhoto, WeddingTheme } from '../types/portal';
import { getHeroGlassStyle, resolveWeddingPalette } from '../utils/weddingThemeUtils';

interface WeddingPhotoGalleryProps {
  photos: WeddingPhoto[];
  theme: WeddingTheme;
  compact?: boolean;
  previewMode?: boolean;
}

export function WeddingPhotoGallery({
  photos,
  theme,
  compact = false,
  previewMode = false,
}: WeddingPhotoGalleryProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const fullscreenContainerRef = useRef<HTMLDivElement | null>(null);

  const visiblePhotos = [...(photos || [])]
    .filter((p) => p.visible !== false && Boolean(p.url))
    .sort((a, b) => a.order - b.order);

  const selectedPhoto =
    selectedPhotoIndex !== null && visiblePhotos[selectedPhotoIndex]
      ? visiblePhotos[selectedPhotoIndex]
      : null;

  // Listen for native browser fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const closeFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setSelectedPhotoIndex(null);
    setDownloadSuccess(false);
  }, []);

  const goToPrevPhoto = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (selectedPhotoIndex === null) return;
      setSelectedPhotoIndex((idx) =>
        idx === null || idx <= 0 ? visiblePhotos.length - 1 : idx - 1
      );
      setDownloadSuccess(false);
    },
    [selectedPhotoIndex, visiblePhotos.length]
  );

  const goToNextPhoto = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (selectedPhotoIndex === null) return;
      setSelectedPhotoIndex((idx) =>
        idx === null || idx >= visiblePhotos.length - 1 ? 0 : idx + 1
      );
      setDownloadSuccess(false);
    },
    [selectedPhotoIndex, visiblePhotos.length]
  );

  // Keyboard navigation inside fullscreen view
  useEffect(() => {
    if (selectedPhotoIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFullscreen();
      } else if (e.key === 'ArrowLeft') {
        goToPrevPhoto();
      } else if (e.key === 'ArrowRight') {
        goToNextPhoto();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeFullscreen, goToNextPhoto, goToPrevPhoto, selectedPhotoIndex]);

  const toggleBrowserFullscreen = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const target = fullscreenContainerRef.current;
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
        } else if ((document as unknown as { webkitExitFullscreen?: () => Promise<void> }).webkitExitFullscreen) {
          await (document as unknown as { webkitExitFullscreen: () => Promise<void> }).webkitExitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Fullscreen toggle failed:', err);
    }
  };

  const handleDownloadPhoto = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedPhoto?.url || downloading) return;

    setDownloading(true);
    setDownloadSuccess(false);

    const safeBaseName = (selectedPhoto.caption || 'wedding_photo')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 36) || 'wedding_photo';
    const filename = `mstudios_${safeBaseName}_${Date.now()}.jpg`;

    try {
      // 1. Try blob download for reliable saving with custom filename
      const res = await fetch(selectedPhoto.url, { mode: 'cors' });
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
      // 2. Fallback: direct anchor download attribute or direct file download
      try {
        const anchor = document.createElement('a');
        anchor.href = selectedPhoto.url;
        anchor.download = filename;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);

        setDownloadSuccess(true);
        window.setTimeout(() => setDownloadSuccess(false), 2400);
      } catch {
        window.open(selectedPhoto.url, '_blank');
      }
    } finally {
      setDownloading(false);
    }
  };

  if (visiblePhotos.length === 0) return null;

  const palette = resolveWeddingPalette(theme);
  const glassStyle = getHeroGlassStyle(theme);
  const isCarousel = palette.photoLayout === 'carousel';

  return (
    <>
      <motion.section
        initial={compact ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        style={glassStyle}
        className={compact ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3.5'}
        aria-label="Wedding Highlights Gallery"
      >
        <div className="flex items-center justify-between px-0.5">
          <span
            style={{ color: palette.accent }}
            className="text-[10px] font-semibold uppercase tracking-[0.22em]"
          >
            Moments Captured
          </span>
          <span style={{ color: palette.subtleText }} className="text-[10px]">
            {visiblePhotos.length} {visiblePhotos.length === 1 ? 'Photo' : 'Photos'}
          </span>
        </div>

        <div
          className={
            isCarousel
              ? 'flex gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory'
              : 'grid grid-cols-2 gap-2.5'
          }
        >
          {visiblePhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                if (!previewMode) setSelectedPhotoIndex(idx);
              }}
              className={`group relative overflow-hidden border transition-transform active:scale-[0.98] ${
                isCarousel
                  ? compact
                    ? 'w-32 h-40 shrink-0 snap-start'
                    : 'w-44 h-56 shrink-0 snap-start'
                  : compact
                    ? 'aspect-[4/5] w-full'
                    : 'aspect-[4/5] w-full'
              }`}
              style={{
                borderRadius: `${Math.max(12, Math.min(20, palette.borderRadius - 4))}px`,
                borderColor: `${palette.accent}44`,
              }}
            >
              <img
                src={photo.url}
                alt={photo.caption || 'Wedding highlight'}
                loading="lazy"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
              />
              {photo.caption && (
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/65 via-black/25 to-transparent text-left pointer-events-none">
                  <p className="text-[10px] text-white/95 line-clamp-1 font-medium">
                    {photo.caption}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      </motion.section>

      {/* Browser Full Screen View with Download Button */}
      {selectedPhoto && !previewMode && (
        <div
          ref={fullscreenContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Browser Full Screen View"
          onClick={closeFullscreen}
          className="fixed inset-0 z-[10000] bg-black/92 backdrop-blur-xl flex flex-col items-center justify-between p-3 sm:p-6 ms-shield-protected select-none overflow-hidden"
        >
          {/* Top Bar with Controls and Download Button */}
          <header
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex items-center justify-between gap-3 pt-safe z-30 pb-2"
          >
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-medium tabular-nums backdrop-blur-md">
                {(selectedPhotoIndex ?? 0) + 1} / {visiblePhotos.length}
              </span>
              {selectedPhoto.caption && (
                <span className="hidden sm:inline-block text-xs text-white/75 line-clamp-1 max-w-[280px]">
                  {selectedPhoto.caption}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Prominent Download Button */}
              <button
                type="button"
                onClick={handleDownloadPhoto}
                disabled={downloading}
                aria-label="Download Photo"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#09090B] hover:bg-white/90 text-xs font-semibold shadow-lg transition-all active:scale-95"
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

              {/* Native Browser Fullscreen Toggle Button */}
              <button
                type="button"
                onClick={toggleBrowserFullscreen}
                aria-label={isBrowserFullscreen ? 'Exit Full Screen' : 'Browser Full Screen'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-all active:scale-95"
                title={isBrowserFullscreen ? 'Exit Full Screen' : 'Browser Full Screen'}
              >
                {isBrowserFullscreen ? (
                  <Minimize2 className="w-4 h-4 text-white" />
                ) : (
                  <Maximize2 className="w-4 h-4 text-white" />
                )}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={closeFullscreen}
                aria-label="Close full screen view"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-all active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Fullscreen Stage with Photo and Navigation */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex-1 flex items-center justify-center overflow-hidden my-auto"
          >
            {/* Previous Arrow Button */}
            {visiblePhotos.length > 1 && (
              <button
                type="button"
                onClick={goToPrevPhoto}
                aria-label="Previous photo"
                className="absolute left-1 sm:left-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center hover:bg-black/90 transition-transform active:scale-95 backdrop-blur-md shadow-xl"
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
            )}

            {/* Photo Container */}
            <div className="relative max-w-full max-h-[78vh] flex items-center justify-center">
              <img
                key={selectedPhoto.id}
                src={selectedPhoto.url}
                alt={selectedPhoto.caption || 'Wedding highlight'}
                draggable={false}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-2xl shadow-2xl transition-all select-none"
              />
            </div>

            {/* Next Arrow Button */}
            {visiblePhotos.length > 1 && (
              <button
                type="button"
                onClick={goToNextPhoto}
                aria-label="Next photo"
                className="absolute right-1 sm:right-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center hover:bg-black/90 transition-transform active:scale-95 backdrop-blur-md shadow-xl"
              >
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            )}
          </div>

          {/* Bottom Bar with Caption and Mobile Download Trigger */}
          <footer
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl text-center pb-safe pt-2 z-20"
          >
            {selectedPhoto.caption && (
              <p className="text-xs sm:text-sm text-white/90 font-medium px-4 line-clamp-2 max-w-xl mx-auto">
                {selectedPhoto.caption}
              </p>
            )}
            <p className="text-[11px] text-white/45 mt-1 font-brand-serif italic">
              M Studios Curated Wedding Gallery
            </p>
          </footer>
        </div>
      )}
    </>
  );
}
