import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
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
  const [selectedPhoto, setSelectedPhoto] = useState<WeddingPhoto | null>(null);
  const visiblePhotos = [...(photos || [])]
    .filter((p) => p.visible !== false && Boolean(p.url))
    .sort((a, b) => a.order - b.order);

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
          {visiblePhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                if (!previewMode) setSelectedPhoto(photo);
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

      {selectedPhoto && !previewMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Preview"
          onClick={() => setSelectedPhoto(null)}
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 ms-shield-protected select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
            className="relative max-w-lg w-full rounded-3xl overflow-hidden bg-black/70 border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Invisible DRM Protection Layer */}
            <div
              className="absolute inset-0 z-10 pointer-events-auto"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />

            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.caption || 'Wedding highlight'}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75dvh] object-contain bg-black/40 pointer-events-none select-none"
            />
            {selectedPhoto.caption && (
              <div className="px-5 py-3.5 bg-black/70 text-center text-xs text-white/90 relative z-20">
                {selectedPhoto.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
