import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronLeft, ChevronRight, Home, X } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { subscribePublishedPortal } from '../services/portalService';
import { PortalState } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

export function PortfolioPage() {
  const [portal, setPortal] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [category, setCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const unsub = subscribePublishedPortal((published) => setPortal(published));
    return () => unsub();
  }, []);

  const visibleItems = useMemo(
    () =>
      [...portal.portfolio]
        .filter((item) => item.visible !== false && Boolean(item.imageUrl))
        .sort((a, b) => a.order - b.order),
    [portal.portfolio]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visibleItems.map((i) => i.category).filter(Boolean)));
    return ['All', ...unique];
  }, [visibleItems]);

  const filtered = useMemo(() => {
    if (category === 'All') return visibleItems;
    return visibleItems.filter((item) => item.category === category);
  }, [category, visibleItems]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && filtered.length > 0) {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft' && filtered.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [filtered.length, lightboxIndex]);

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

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
          <Link
            to="/services"
            className="text-[15px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] min-h-[48px] inline-flex items-center whitespace-nowrap shrink-0"
          >
            Services
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-[14px] tracking-[0.16em] text-[var(--theme-gold)] uppercase font-semibold">
            Selected Works
          </p>
          <h1 className="font-brand-serif text-[2.4rem] sm:text-[3.25rem] font-semibold text-[var(--theme-text)] leading-tight text-balance">
            Photography Portfolio
          </h1>
          <p className="text-[19px] text-[var(--theme-text-muted)] leading-relaxed">
            A curated collection of timeless moments captured by M Studios.
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-5 py-2.5 rounded-2xl text-[16px] font-semibold whitespace-nowrap border transition-colors min-h-[48px] ${
                  category === cat
                    ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)] border-[var(--theme-accent)]'
                    : 'bg-[var(--theme-surface-strong)] text-[var(--theme-text)] border-[var(--theme-border)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <GlassCard className="max-w-lg mx-auto p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl mx-auto bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)]">
              <Camera className="w-6 h-6" />
            </div>
            <h2 className="font-brand-serif text-[28px] font-semibold text-[var(--theme-text)]">
              No Photographs Published Yet
            </h2>
            <p className="text-[17px] text-[var(--theme-text-muted)] leading-relaxed">
              Authentic M Studios photographs will be displayed here once added through the Administrator Dashboard.
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                  setLightboxIndex(idx);
                }}
                className={`group relative overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
                  item.aspectRatio === 'landscape'
                    ? 'sm:col-span-2 aspect-[16/10]'
                    : item.aspectRatio === 'square'
                      ? 'aspect-square'
                      : 'aspect-[3/4]'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/82 via-black/30 to-transparent text-white">
                  <div className="text-[16px] font-semibold truncate">{item.title}</div>
                  <div className="text-[13px] text-white/85 truncate">{item.category}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/94 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[82vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={() =>
                  setLightboxIndex(
                    ((lightboxIndex ?? 0) - 1 + filtered.length) % filtered.length
                  )
                }
                className="absolute left-2 sm:left-4 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />
            {filtered.length > 1 && (
              <button
                type="button"
                aria-label="Next photograph"
                onClick={() =>
                  setLightboxIndex(((lightboxIndex ?? 0) + 1) % filtered.length)
                }
                className="absolute right-2 sm:right-4 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="mt-4 text-center text-white max-w-xl">
            <h2 className="font-brand-serif text-2xl font-medium">{activeItem.title}</h2>
            <p className="text-[14px] text-white/80 mt-1">
              {activeItem.category}
              {activeItem.caption ? ` · ${activeItem.caption}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
