import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Camera, Loader2, Shield } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { isFirebaseConfigured } from '../services/firebase';
import { subscribePublishedWeddingPortal } from '../services/weddingPortalService';
import { WeddingLink, WeddingPortal } from '../types/portal';
import { DEFAULT_WEDDING_PORTAL_SLUG } from '../utils/defaults';
import { useContentProtection } from '../utils/useContentProtection';
import {
  getHeadingFontClass,
  getHeroGlassStyle,
  resolveWeddingPalette,
} from '../utils/weddingThemeUtils';
import { WeddingLinkCard } from '../components/WeddingLinkCard';
import { WeddingMonogram } from '../components/WeddingMonogram';
import { WeddingPhotoGallery } from '../components/WeddingPhotoGallery';

const DEFAULT_BACKDROP_PHOTO = '/src/assets/images/portfolio_wedding_editorial_1796139901557.jpg';

export function WeddingPortalPage() {
  const { slug } = useParams<{ slug?: string }>();
  const activeSlug = slug || DEFAULT_WEDDING_PORTAL_SLUG;

  const [portal, setPortal] = useState<WeddingPortal | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const viewTrackedRef = useRef<string | null>(null);

  const { warningMessage, isWindowObscured } = useContentProtection(true);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    const unsub = subscribePublishedWeddingPortal(
      activeSlug,
      (data) => {
        if (!data) {
          setPortal(null);
          setNotFound(true);
        } else {
          setPortal(data);
          setNotFound(false);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Wedding portal subscription error:', err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [activeSlug]);

  useEffect(() => {
    if (portal && viewTrackedRef.current !== portal.slug && isFirebaseConfigured) {
      viewTrackedRef.current = portal.slug;
      void trackAnalyticsEvent('page_view', `wedding-${portal.slug}`, portal.coupleName);
    }
  }, [portal]);

  const handleLinkClick = (link: WeddingLink) => {
    void trackAnalyticsEvent(
      'link_click',
      link.id,
      `${portal?.coupleName || activeSlug}: ${link.title}`
    );
  };

  if (loading) {
    return (
      <div className="min-h-dvh ms-wedding-canvas flex items-center justify-center px-4">
        <div className="ms-wedding-glass rounded-3xl px-7 py-5 flex items-center gap-3 text-sm text-[#6B5846]">
          <Loader2 className="w-4 h-4 animate-spin text-[#9E8057]" />
          <span>Opening wedding gallery...</span>
        </div>
      </div>
    );
  }

  if (notFound || !portal) {
    return (
      <div className="min-h-dvh ms-wedding-canvas flex items-center justify-center px-4 py-8">
        <div className="ms-wedding-glass rounded-[30px] max-w-md w-full p-8 text-center space-y-4">
          <WeddingMonogram monogramText="M" className="w-20 h-20 mx-auto" />
          <h1 className="font-brand-serif text-3xl font-semibold text-[#36291F]">
            Wedding Gallery Unavailable
          </h1>
          <p className="text-sm text-[#6B5846] leading-relaxed">
            This client wedding portal is either unpublished or could not be located.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#36291F] text-[#FDFBF7] text-xs font-medium tracking-wider uppercase hover:bg-[#241B14] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to M Studios</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleLinks = [...(portal.links || [])]
    .filter((l) => l.visible)
    .sort((a, b) => a.order - b.order);

  const visiblePhotos = [...(portal.photos || [])]
    .filter((p) => p.visible !== false && Boolean(p.url))
    .sort((a, b) => a.order - b.order);

  const palette = resolveWeddingPalette(portal.theme);
  const heroStyle = getHeroGlassStyle(portal.theme);
  const headingFont = getHeadingFontClass(portal.theme?.typography);
  const backdropSrc = portal.backdropImageUrl || DEFAULT_BACKDROP_PHOTO;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`min-h-dvh relative overflow-x-hidden pt-safe pb-safe ms-shield-protected select-none transition-colors duration-300 ${
        isWindowObscured ? 'blur-md' : ''
      }`}
      style={{
        backgroundColor: palette.bg,
        backgroundImage: palette.dark
          ? `radial-gradient(at 15% 10%, rgba(255,255,255,0.06) 0px, transparent 50%), radial-gradient(at 85% 85%, ${palette.accent}1A 0px, transparent 52%)`
          : `radial-gradient(at 12% 8%, rgba(255, 254, 250, 0.85) 0px, transparent 48%), radial-gradient(at 88% 14%, ${palette.accent}24 0px, transparent 48%), radial-gradient(at 20% 80%, ${palette.accent}1F 0px, transparent 54%)`,
      }}
    >
      {/* Screenshot / Context Menu Warning Banner */}
      {warningMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] px-4 py-2.5 rounded-full bg-[#18181B]/90 border border-[#9E8057]/50 text-[#FDFBF7] text-xs font-medium shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in zoom-in-95">
          <Shield className="w-3.5 h-3.5 text-[#C8B28E] shrink-0" />
          <span className="text-center">{warningMessage}</span>
        </div>
      )}

      {/* Atmospheric blurred backdrop photo layer for optical glass refraction */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <img
          src={backdropSrc}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-110 pointer-events-none transition-all duration-500"
          style={{
            opacity: palette.backdropOpacity,
            filter: `blur(${palette.backdropBlur}px) saturate(0.85)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: palette.dark
              ? 'radial-gradient(circle at 50% 25%, transparent 0%, rgba(9,9,11,0.55) 100%)'
              : 'radial-gradient(circle at 20% 15%, rgba(255,253,249,0.58) 0%, transparent 55%)',
          }}
        />
      </div>

      <div className="max-w-[460px] mx-auto px-4 pt-6 sm:pt-8 pb-12 space-y-5 relative z-10">
        {/* Luxury Glass Stationery Hero Card */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
          style={heroStyle}
          className="px-6 py-8 sm:px-8 sm:py-9 text-center relative overflow-hidden"
        >
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            style={{ color: `${palette.accent}48` }}
            className="pointer-events-none absolute -top-2 -right-2 w-28 h-28"
          >
            <path d="M108 10 C82 28, 70 55, 68 92" stroke="currentColor" strokeWidth="0.9" />
            <path d="M92 26 C82 22, 78 15, 83 8 C90 12, 93 19, 92 26Z" stroke="currentColor" strokeWidth="0.8" />
            <path d="M80 48 C69 45, 63 38, 68 30 C76 33, 81 40, 80 48Z" stroke="currentColor" strokeWidth="0.8" />
          </svg>
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            style={{ color: `${palette.accent}40` }}
            className="pointer-events-none absolute -bottom-2 -left-2 w-28 h-28 rotate-180"
          >
            <path d="M108 10 C82 28, 70 55, 68 92" stroke="currentColor" strokeWidth="0.9" />
            <path d="M92 26 C82 22, 78 15, 83 8 C90 12, 93 19, 92 26Z" stroke="currentColor" strokeWidth="0.8" />
            <path d="M80 48 C69 45, 63 38, 68 30 C76 33, 81 40, 80 48Z" stroke="currentColor" strokeWidth="0.8" />
          </svg>

          <div className="flex flex-col items-center relative z-10">
            {palette.showMonogram && (
              <WeddingMonogram
                monogramText={portal.monogramText}
                imageUrl={portal.monogramImageUrl}
                className="w-24 h-24 sm:w-26 sm:h-26 mb-5"
              />
            )}

            <p
              style={{ color: palette.accent }}
              className="font-brand-serif italic text-sm sm:text-[15px] tracking-[0.04em]"
            >
              The Wedding Celebration of
            </p>

            <h1
              style={{ color: palette.text }}
              className={`mt-1.5 ${headingFont} text-[2rem] sm:text-[2.45rem] font-semibold leading-[1.1] tracking-[0.015em] text-balance`}
            >
              {portal.coupleName}
            </h1>

            {portal.weddingDate && (
              <div
                style={{ color: palette.accent }}
                className="mt-3.5 inline-flex items-center gap-3 text-xs font-medium tracking-[0.34em]"
              >
                <span
                  className="w-8 h-px"
                  style={{ background: `linear-gradient(to right, transparent, ${palette.accent})` }}
                  aria-hidden="true"
                />
                <span>{portal.weddingDate}</span>
                <span
                  className="w-8 h-px"
                  style={{ background: `linear-gradient(to left, transparent, ${palette.accent})` }}
                  aria-hidden="true"
                />
              </div>
            )}

            {portal.welcomeMessage && (
              <p
                style={{ color: palette.mutedText }}
                className="mt-4 text-[13.5px] sm:text-[14px] leading-[1.65] max-w-[35ch] mx-auto"
              >
                {portal.welcomeMessage}
              </p>
            )}
          </div>
        </motion.header>

        {/* Wedding Linktree Cards */}
        <main className="space-y-3" aria-label="Wedding Gallery & Links">
          {visibleLinks.length === 0 && visiblePhotos.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              style={heroStyle}
              className="px-6 py-7 text-center space-y-2.5"
            >
              <div
                style={{
                  borderColor: `${palette.accent}66`,
                  color: palette.accent,
                  background: palette.dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,253,249,0.85)',
                }}
                className="w-10 h-10 rounded-full mx-auto border flex items-center justify-center"
              >
                <Camera className="w-4 h-4" />
              </div>
              <h2
                style={{ color: palette.text }}
                className={`${headingFont} text-2xl font-medium`}
              >
                Gallery Collection Preparing
              </h2>
              <p
                style={{ color: palette.subtleText }}
                className="text-xs sm:text-[13px] max-w-[34ch] mx-auto leading-relaxed"
              >
                Curated photo folders and film highlights will appear here as soon as M Studios publishes your collection links.
              </p>
            </motion.div>
          ) : (
            visibleLinks.map((link, idx) => (
              <React.Fragment key={link.id}>
                {idx === 1 && (
                  <div className="py-2.5 flex items-center justify-center gap-3">
                    <div
                      className="w-10 h-px"
                      style={{ background: `linear-gradient(to right, transparent, ${palette.accent}88)` }}
                      aria-hidden="true"
                    />
                    <span
                      style={{ color: palette.accent }}
                      className="font-brand-serif tracking-[0.24em] text-[11px] font-semibold uppercase"
                    >
                      Wedding Suppliers
                    </span>
                    <div
                      className="w-10 h-px"
                      style={{ background: `linear-gradient(to left, transparent, ${palette.accent}88)` }}
                      aria-hidden="true"
                    />
                  </div>
                )}
                <WeddingLinkCard
                  link={link}
                  theme={portal.theme}
                  index={idx}
                  onTrackClick={handleLinkClick}
                />
              </React.Fragment>
            ))
          )}
        </main>

        {/* Curated Uploaded Wedding Photos */}
        {visiblePhotos.length > 0 && (
          <WeddingPhotoGallery photos={visiblePhotos} theme={portal.theme} />
        )}

        {/* Quiet Editorial Footer */}
        <footer className="pt-5 text-center space-y-1.5">
          <div
            className="w-12 h-px mx-auto mb-3.5"
            style={{ background: `linear-gradient(to right, transparent, ${palette.accent}, transparent)` }}
            aria-hidden="true"
          />
          <p
            style={{ color: palette.accent }}
            className="font-brand-serif italic text-sm"
          >
            {portal.footerText || 'Curated by M Studios'}
          </p>
        </footer>
      </div>
    </div>
  );
}
