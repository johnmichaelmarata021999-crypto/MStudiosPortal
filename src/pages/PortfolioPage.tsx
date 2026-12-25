import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Camera, Film, Home, Image as ImageIcon } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { subscribePublishedPortal } from '../services/portalService';
import { PortalState } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import {
  getAlbumPhotos,
  getPortfolioMediaType,
  hasPortfolioMedia,
  isGenericPortfolioTitle,
} from '../utils/portfolioMedia';
import { readPublishedPortalCache } from '../utils/themes';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';
import { PortfolioItemLightbox, PortfolioMediaTile } from '../components/PortfolioMediaDisplay';

export function PortfolioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const [portal, setPortal] = useState<PortalState>(
    () => readPublishedPortalCache() || INITIAL_PORTAL_STATE
  );
  const [activeTab, setActiveTab] = useState<'photo' | 'film'>(
    initialTabParam === 'videos' || initialTabParam === 'film' ? 'film' : 'photo'
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const unsub = subscribePublishedPortal((published) => setPortal(published));
    return () => unsub();
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'videos' || tabParam === 'film') {
      setActiveTab('film');
    } else if (tabParam === 'photos' || tabParam === 'photo') {
      setActiveTab('photo');
    }
  }, [searchParams]);

  const visibleItems = useMemo(
    () =>
      [...portal.portfolio]
        .filter((item) => item.visible !== false && hasPortfolioMedia(item))
        .sort((a, b) => a.order - b.order),
    [portal.portfolio]
  );

  const photoItems = useMemo(
    () => visibleItems.filter((item) => getPortfolioMediaType(item) === 'photo'),
    [visibleItems]
  );
  const videoItems = useMemo(
    () => visibleItems.filter((item) => getPortfolioMediaType(item) === 'film'),
    [visibleItems]
  );

  const currentItems = activeTab === 'photo' ? photoItems : videoItems;

  const switchTab = (next: 'photo' | 'film') => {
    setActiveTab(next);
    setLightboxIndex(null);
    setSearchParams({ tab: next === 'film' ? 'videos' : 'photos' }, { replace: true });
  };

  const activeItem = lightboxIndex !== null ? currentItems[lightboxIndex] : null;

  return (
    <div className="min-h-dvh ms-theme-canvas pb-safe">
      <header
        className="sticky top-0 z-20 border-b border-[var(--theme-border)] backdrop-blur-xl pt-safe"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--theme-text)] hover:opacity-75 min-h-[48px] whitespace-nowrap shrink-0"
          >
            <Home className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <div className="hidden sm:flex items-center gap-2.5 min-w-0">
            <MStudiosMonogram className="w-8 h-8 shrink-0" />
            <span className="font-brand-serif text-[20px] font-semibold text-[var(--theme-text)] whitespace-nowrap">
              {portal.brandTitle || 'M Studios'}
            </span>
          </div>
          <div className="w-24 hidden sm:block" aria-hidden="true" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-[14px] tracking-[0.16em] text-[var(--theme-gold)] uppercase font-semibold">
            Selected Works
          </p>
          <h1 className="font-brand-serif text-[2.4rem] sm:text-[3.25rem] font-semibold text-[var(--theme-text)] leading-tight text-balance">
            Portfolio
          </h1>
          <p className="text-[19px] text-[var(--theme-text-muted)] leading-relaxed">
            {activeTab === 'film'
              ? 'Films and highlight reels captured by M Studios.'
              : 'Curated photography albums captured by M Studios.'}
          </p>
        </div>

        {/* Separate Photo / Video Portfolio Switcher */}
        <div className="flex justify-center">
          <div className="inline-flex p-1 rounded-2xl bg-[var(--theme-surface-strong)] border border-[var(--theme-border)] shadow-sm">
            <button
              type="button"
              onClick={() => switchTab('photo')}
              className={`px-5 py-2.5 rounded-xl text-[15px] font-semibold inline-flex items-center gap-2 transition-colors min-h-[44px] ${
                activeTab === 'photo'
                  ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Photos ({photoItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab('film')}
              className={`px-5 py-2.5 rounded-xl text-[15px] font-semibold inline-flex items-center gap-2 transition-colors min-h-[44px] ${
                activeTab === 'film'
                  ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Videos ({videoItems.length})</span>
            </button>
          </div>
        </div>

        {currentItems.length === 0 ? (
          <GlassCard className="max-w-lg mx-auto p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl mx-auto bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)]">
              {activeTab === 'film' ? <Film className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
            </div>
            <h2 className="font-brand-serif text-[28px] font-semibold text-[var(--theme-text)]">
              {activeTab === 'film' ? 'No Videos Published Yet' : 'No Photo Albums Yet'}
            </h2>
            <p className="text-[17px] text-[var(--theme-text-muted)] leading-relaxed">
              {activeTab === 'film'
                ? 'M Studios films and highlight videos will appear here once added.'
                : 'Authentic M Studios photography albums will be displayed here once added.'}
            </p>
          </GlassCard>
        ) : activeTab === 'film' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {currentItems.map((item, idx) => (
              <div key={item.id} className="space-y-2.5">
                <button
                  type="button"
                  aria-label={item.title || 'Play video'}
                  onClick={() => {
                    void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                    setLightboxIndex(idx);
                  }}
                  className="group relative w-full aspect-video overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[#161618] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)]"
                >
                  <PortfolioMediaTile item={item} centerPlay />
                </button>
                {!isGenericPortfolioTitle(item.title) && (
                  <h2 className="font-brand-serif text-[21px] font-semibold text-[var(--theme-text)] px-1 leading-snug">
                    {item.title}
                  </h2>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentItems.map((item, idx) => {
              const photoCount = getAlbumPhotos(item).length;
              return (
                <div key={item.id} className="space-y-2">
                  <button
                    type="button"
                    aria-label={item.title || 'Open photo album'}
                    onClick={() => {
                      void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                      setLightboxIndex(idx);
                    }}
                    className={`group relative w-full overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
                      item.aspectRatio === 'landscape'
                        ? 'aspect-[16/10]'
                        : item.aspectRatio === 'square'
                          ? 'aspect-square'
                          : 'aspect-[3/4]'
                    }`}
                  >
                    <PortfolioMediaTile item={item} />
                  </button>
                  {(!isGenericPortfolioTitle(item.title) || photoCount > 1) && (
                    <div className="px-1 flex items-baseline justify-between gap-2">
                      {!isGenericPortfolioTitle(item.title) && (
                        <h2 className="font-brand-serif text-[20px] font-semibold text-[var(--theme-text)] leading-snug truncate">
                          {item.title}
                        </h2>
                      )}
                      {photoCount > 1 && (
                        <span className="text-[12px] font-medium text-[var(--theme-text-muted)] whitespace-nowrap shrink-0">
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
      </main>

      {activeItem && (
        <PortfolioItemLightbox
          item={activeItem}
          onClose={() => setLightboxIndex(null)}
          onPrevItem={
            currentItems.length > 1
              ? () =>
                  setLightboxIndex(
                    ((lightboxIndex ?? 0) - 1 + currentItems.length) % currentItems.length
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
