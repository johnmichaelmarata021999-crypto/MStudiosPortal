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

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.order - b.order),
    [items]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(sortedItems.map((i) => i.category).filter(Boolean)));
    return ['All', ...unique];
  }, [sortedItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return sortedItems;
    return sortedItems.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, sortedItems]);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Portfolio Gallery"
      onClick={onClose}
    >
      <GlassCard
        opacity={94}
        blur={26}
        radius={28}
        className="w-full max-w-4xl h-full sm:h-auto sm:max-h-[88vh] flex flex-col overflow-hidden rounded-none sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-black/10">
          <div>
            <h2 className="font-brand-serif text-2xl sm:text-3xl font-semibold text-[#09090B]">
              M Studios Portfolio
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Curated frames · Tap any photograph for full-screen preview
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portfolio gallery"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#52525B] hover:text-[#09090B] hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-5 sm:px-7 py-3 border-b border-black/10 flex items-center gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setLightboxIndex(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all min-h-[38px] ${
                selectedCategory === cat
                  ? 'bg-[#09090B] text-white shadow-sm'
                  : 'bg-white/75 text-[#52525B] border border-black/10 hover:text-[#09090B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#52525B]">
              No photographs in this category yet. Upload images in the Administrator Dashboard.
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
                    className={`group relative overflow-hidden rounded-2xl border border-black/10 bg-[#F4F4F6] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
                      item.aspectRatio === 'landscape'
                        ? 'sm:col-span-2 aspect-[16/10]'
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
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-white to-zinc-200 text-[#52525B]">
                        <Camera className="w-7 h-7 mb-2 opacity-65" />
                        <span className="text-xs font-medium text-center">{item.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      <div className="text-[11px] text-zinc-200 truncate">
                        {item.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {onBookClick && (
          <div className="px-5 sm:px-7 py-3.5 border-t border-black/10 bg-white/75 flex items-center justify-between gap-4 pb-safe">
            <span className="text-xs text-[#52525B]">
              Inspired by a session style?
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookClick();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#09090B] text-white text-xs font-medium whitespace-nowrap shrink-0 min-h-[40px] hover:bg-black transition-colors"
            >
              Book a Photoshoot
            </button>
          </div>
        )}
      </GlassCard>

      {/* Fullscreen Lightbox */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close full-screen preview"
            className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors"
          >
            <X className="w-5 h-5" />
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
                className="absolute left-2 sm:left-4 w-11 h-11 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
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
                className="absolute right-2 sm:right-4 w-11 h-11 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="mt-4 text-center text-white max-w-xl">
            <h3 className="font-brand-serif text-xl font-medium">
              {activeLightboxItem.title}
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              {activeLightboxItem.category}
              {activeLightboxItem.caption ? ` · ${activeLightboxItem.caption}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
