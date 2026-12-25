import React, { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PortfolioItem } from '../types/portal';
import { GlassCard } from './GlassCard';

interface PortfolioGalleryModalProps {
  open: boolean;
  onClose: () => void;
  items: PortfolioItem[];
  onBookClick?: () => void;
}

export function PortfolioGalleryModal({
  open,
  onClose,
  items,
  onBookClick,
}: PortfolioGalleryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const visibleItems = useMemo(
    () =>
      [...items]
        .filter((i) => i.visible !== false && Boolean(i.imageUrl))
        .sort((a, b) => a.order - b.order),
    [items]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visibleItems.map((i) => i.category).filter(Boolean)));
    return ['All', ...unique];
  }, [visibleItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return visibleItems;
    return visibleItems.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, visibleItems]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) {
          setLightboxIndex(null);
        } else {
          onClose();
        }
      } else if (lightboxIndex !== null && filteredItems.length > 0) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % filteredItems.length
          );
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + filteredItems.length) % filteredItems.length
          );
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [filteredItems.length, lightboxIndex, onClose, open]);

  if (!open) return null;

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md p-0 sm:p-6"
      style={{ backgroundColor: 'var(--theme-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Photo Gallery"
      onClick={onClose}
    >
      <GlassCard
        opacity={96}
        blur={26}
        radius={28}
        className="w-full max-w-5xl h-full sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden rounded-none sm:rounded-[28px]"
        style={{ backgroundColor: 'var(--theme-surface-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[var(--theme-border)]">
          <div>
            <h2 className="font-brand-serif text-[28px] sm:text-[32px] font-semibold text-[var(--theme-text)] leading-tight">
              Photo Gallery
            </h2>
            <p className="text-[14px] text-[var(--theme-text-muted)] mt-0.5">
              Tap any photograph to see it larger
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo gallery"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--theme-text)] bg-[var(--theme-accent-soft)] hover:opacity-85 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {categories.length > 1 && (
          <div className="px-5 sm:px-7 py-3 border-b border-[var(--theme-border)] flex items-center gap-2 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 rounded-xl text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all min-h-[44px] border ${
                  selectedCategory === cat
                    ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)] border-[var(--theme-accent)]'
                    : 'bg-[var(--theme-bg)] text-[var(--theme-text)] border-[var(--theme-border)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {filteredItems.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl mx-auto bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)]">
                <Camera className="w-6 h-6" />
              </div>
              <h3 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)]">
                Photos Coming Soon
              </h3>
              <p className="text-[17px] text-[var(--theme-text-muted)] max-w-md mx-auto leading-relaxed">
                Authentic M Studios photographs will appear here as soon as they are uploaded.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredItems.map((item, idx) => {
                const failed = failedIds[item.id] || !item.imageUrl;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group relative overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
                      item.aspectRatio === 'landscape'
                        ? 'sm:col-span-2 aspect-[16/10]'
                        : item.aspectRatio === 'square'
                          ? 'aspect-square'
                          : 'aspect-[3/4]'
                    }`}
                  >
                    {!failed ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-[var(--theme-text-muted)]">
                        <Camera className="w-7 h-7 mb-2 opacity-70" />
                        <span className="text-[14px] font-medium text-center">{item.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                      <div className="text-[15px] font-semibold truncate">{item.title}</div>
                      <div className="text-[13px] text-white/85 truncate">
                        {item.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {onBookClick && (
          <div className="px-5 sm:px-7 py-4 border-t border-[var(--theme-border)] bg-[var(--theme-bg)] flex items-center justify-between gap-4 pb-safe">
            <span className="text-[15px] text-[var(--theme-text-muted)]">
              Want to book a session with M Studios?
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookClick();
              }}
              className="ms-primary-btn px-5 py-2.5 rounded-xl text-[15px] font-semibold whitespace-nowrap shrink-0 min-h-[48px]"
            >
              BOOK NOW
            </button>
          </div>
        )}
      </GlassCard>

      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close full-screen preview"
            className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[82vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredItems.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={() =>
                  setLightboxIndex(
                    ((lightboxIndex ?? 0) - 1 + filteredItems.length) %
                      filteredItems.length
                  )
                }
                className="absolute left-2 sm:left-4 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={activeLightboxItem.imageUrl}
              alt={activeLightboxItem.title}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />

            {filteredItems.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={() =>
                  setLightboxIndex(((lightboxIndex ?? 0) + 1) % filteredItems.length)
                }
                className="absolute right-2 sm:right-4 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="mt-4 text-center text-white max-w-xl">
            <h3 className="font-brand-serif text-2xl font-medium">
              {activeLightboxItem.title}
            </h3>
            <p className="text-[14px] text-white/80 mt-1">
              {activeLightboxItem.category}
              {activeLightboxItem.caption ? ` · ${activeLightboxItem.caption}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
