import React, { useMemo, useState } from 'react';
import { Camera, Film, Image as ImageIcon, X } from 'lucide-react';
import { PortfolioItem } from '../types/portal';
import {
  getAlbumPhotos,
  getPortfolioMediaType,
  hasPortfolioMedia,
  isGenericPortfolioTitle,
} from '../utils/portfolioMedia';
import { GlassCard } from './GlassCard';
import { PortfolioItemLightbox, PortfolioMediaTile } from './PortfolioMediaDisplay';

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
  const [activeTab, setActiveTab] = useState<'photo' | 'film'>('photo');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const visibleItems = useMemo(
    () =>
      [...items]
        .filter((i) => i.visible !== false && hasPortfolioMedia(i))
        .sort((a, b) => a.order - b.order),
    [items]
  );

  const photoItems = useMemo(
    () => visibleItems.filter((i) => getPortfolioMediaType(i) === 'photo'),
    [visibleItems]
  );
  const videoItems = useMemo(
    () => visibleItems.filter((i) => getPortfolioMediaType(i) === 'film'),
    [visibleItems]
  );

  const currentItems = activeTab === 'photo' ? photoItems : videoItems;

  if (!open) return null;

  const activeLightboxItem =
    lightboxIndex !== null ? currentItems[lightboxIndex] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md p-0 sm:p-6"
      style={{ backgroundColor: 'var(--theme-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Portfolio"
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
              Portfolio
            </h2>
            <p className="text-[14px] text-[var(--theme-text-muted)] mt-0.5">
              {activeTab === 'film'
                ? 'Tap any video to play inside the app'
                : 'Tap any album to browse all photos'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portfolio gallery"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--theme-text)] bg-[var(--theme-accent-soft)] hover:opacity-85 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Separate Photo / Video Tabs */}
        <div className="px-5 sm:px-7 py-3 border-b border-[var(--theme-border)] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('photo');
              setLightboxIndex(null);
            }}
            className={`px-4 py-2 rounded-xl text-[14px] font-semibold inline-flex items-center gap-1.5 transition-colors min-h-[40px] border ${
              activeTab === 'photo'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)] border-[var(--theme-accent)]'
                : 'bg-[var(--theme-bg)] text-[var(--theme-text)] border-[var(--theme-border)]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Photos ({photoItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('film');
              setLightboxIndex(null);
            }}
            className={`px-4 py-2 rounded-xl text-[14px] font-semibold inline-flex items-center gap-1.5 transition-colors min-h-[40px] border ${
              activeTab === 'film'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)] border-[var(--theme-accent)]'
                : 'bg-[var(--theme-bg)] text-[var(--theme-text)] border-[var(--theme-border)]'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Videos ({videoItems.length})</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {currentItems.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl mx-auto bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)]">
                {activeTab === 'film' ? <Film className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
              </div>
              <h3 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)]">
                {activeTab === 'film' ? 'Videos Coming Soon' : 'Albums Coming Soon'}
              </h3>
              <p className="text-[17px] text-[var(--theme-text-muted)] max-w-md mx-auto leading-relaxed">
                {activeTab === 'film'
                  ? 'M Studios highlight films and videos will appear here once linked.'
                  : 'Authentic M Studios photography albums will appear here as soon as they are uploaded.'}
              </p>
            </div>
          ) : activeTab === 'film' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {currentItems.map((item, idx) => (
                <div key={item.id} className="space-y-2">
                  <button
                    type="button"
                    aria-label={item.title || 'Play video'}
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative w-full aspect-video overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[#161618] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)]"
                  >
                    <PortfolioMediaTile item={item} centerPlay />
                  </button>
                  {!isGenericPortfolioTitle(item.title) && (
                    <p className="font-brand-serif text-[19px] font-semibold text-[var(--theme-text)] px-1 truncate">
                      {item.title}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {currentItems.map((item, idx) => {
                const failed = failedIds[item.id];
                const photoCount = getAlbumPhotos(item).length;
                return (
                  <div key={item.id} className="space-y-1.5">
                    <button
                      type="button"
                      aria-label={item.title || 'Open photo album'}
                      onClick={() => setLightboxIndex(idx)}
                      className={`group relative w-full overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
                        item.aspectRatio === 'landscape'
                          ? 'aspect-[16/10]'
                          : item.aspectRatio === 'square'
                            ? 'aspect-square'
                            : 'aspect-[3/4]'
                      }`}
                    >
                      {!failed ? (
                        <PortfolioMediaTile
                          item={item}
                          onImageError={() =>
                            setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                          }
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-[var(--theme-text-muted)]">
                          <Camera className="w-7 h-7 mb-2 opacity-70" />
                        </div>
                      )}
                    </button>
                    {(!isGenericPortfolioTitle(item.title) || photoCount > 1) && (
                      <div className="px-1 flex items-baseline justify-between gap-2">
                        {!isGenericPortfolioTitle(item.title) && (
                          <p className="font-brand-serif text-[18px] font-semibold text-[var(--theme-text)] truncate">
                            {item.title}
                          </p>
                        )}
                        {photoCount > 1 && (
                          <span className="text-[12px] text-[var(--theme-text-muted)] whitespace-nowrap shrink-0">
                            {photoCount} photos
                          </span>
                        )}
                      </div>
                    )}
                  </div>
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
        <PortfolioItemLightbox
          item={activeLightboxItem}
          zIndexClass="z-[60]"
          onClose={() => setLightboxIndex(null)}
          onPrevItem={
            currentItems.length > 1
              ? () =>
                  setLightboxIndex(
                    ((lightboxIndex ?? 0) - 1 + currentItems.length) %
                      currentItems.length
                  )
              : undefined
          }
          onNextItem={
            currentItems.length > 1
              ? () =>
                  setLightboxIndex(((lightboxIndex ?? 0) + 1) % currentItems.length)
              : undefined
          }
        />
      )}
    </div>
  );
}
