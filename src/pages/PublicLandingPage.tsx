import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Share2 } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { isFirebaseConfigured } from '../services/firebase';
import { subscribePublishedPortal } from '../services/portalService';
import { PortfolioItem, PortalLink, PortalState, SocialLink } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { getFooterFontOption } from '../utils/fonts';
import {
  getPortfolioMediaType,
  hasPortfolioMedia,
  isGenericPortfolioTitle,
} from '../utils/portfolioMedia';
import { applyThemeToDocument, readPublishedPortalCache } from '../utils/themes';
import { isValidHttpUrl, sanitizeExternalUrl } from '../utils/urlSafety';
import { BookingContactModal } from '../components/BookingContactModal';
import { ClientReviewCard } from '../components/ClientReviewCard';
import { GlassCard } from '../components/GlassCard';
import { LinkButton } from '../components/LinkButton';
import { PortfolioGalleryModal } from '../components/PortfolioGalleryModal';
import { PortfolioItemLightbox, PortfolioMediaTile } from '../components/PortfolioMediaDisplay';
import { ProfileHeader } from '../components/ProfileHeader';
import { ShareQrModal } from '../components/ShareQrModal';
import { SocialIcons } from '../components/SocialIcons';

export function PublicLandingPage() {
  const cachedPortal = useMemo(() => readPublishedPortalCache(), []);
  const [portal, setPortal] = useState<PortalState>(() => cachedPortal || INITIAL_PORTAL_STATE);
  const [loaded, setLoaded] = useState<boolean>(
    () => Boolean(cachedPortal) || !isFirebaseConfigured
  );
  const [modalMode, setModalMode] = useState<'booking' | 'contact' | 'location' | null>(null);
  const [initialService, setInitialService] = useState('');
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const viewTrackedRef = useRef(false);

  useEffect(() => {
    if (portal.appearance.themeId) {
      applyThemeToDocument(portal.appearance.themeId);
    }
  }, [portal.appearance.themeId]);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setLoaded(true);
    }, 1500);

    const unsub = subscribePublishedPortal(
      (publishedState) => {
        window.clearTimeout(fallbackTimer);
        setPortal(publishedState);
        setLoaded(true);
      },
      (err) => {
        console.error('Portal subscription notice:', err.message);
        window.clearTimeout(fallbackTimer);
        setLoaded(true);
      }
    );
    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

  useEffect(() => {
    if (loaded && !viewTrackedRef.current && isFirebaseConfigured) {
      viewTrackedRef.current = true;
      void trackAnalyticsEvent('page_view', portal.slug || 'm-studios', portal.brandTitle);
    }
  }, [loaded, portal.brandTitle, portal.slug]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3200);
  };

  // Match the Admin Live Preview faithfully: show every enabled M Studios link (excluding legacy event-gallery links)
  const activeLinks = useMemo(
    () =>
      [...portal.links]
        .filter((l) => l.enabled && l.actionType !== 'events' && l.url !== '/events')
        .sort((a, b) => a.order - b.order),
    [portal.links]
  );

  const visibleServices = useMemo(
    () =>
      [...portal.services]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [portal.services]
  );

  const visiblePortfolio = useMemo(
    () =>
      [...portal.portfolio]
        .filter((p) => p.visible !== false && hasPortfolioMedia(p))
        .sort((a, b) => a.order - b.order),
    [portal.portfolio]
  );

  const visiblePhotos = useMemo(
    () => visiblePortfolio.filter((p) => getPortfolioMediaType(p) === 'photo'),
    [visiblePortfolio]
  );

  const visibleVideos = useMemo(
    () => visiblePortfolio.filter((p) => getPortfolioMediaType(p) === 'film'),
    [visiblePortfolio]
  );

  const visibleReviews = useMemo(
    () =>
      [...(portal.reviews || [])]
        .filter((r) => r.visible !== false && (r.quote || '').trim().length > 0)
        .sort((a, b) => a.order - b.order),
    [portal.reviews]
  );

  const activePromotions = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return portal.promotions.filter((promo) => {
      if (!promo.visible) return false;
      if (promo.startDate && today < promo.startDate) return false;
      if (promo.endDate && today > promo.endDate) return false;
      return true;
    });
  }, [portal.promotions]);

  const handleLinkActivate = (link: PortalLink, e: React.MouseEvent) => {
    void trackAnalyticsEvent('link_click', link.id, link.title);

    if (link.actionType === 'booking') {
      e.preventDefault();
      setInitialService('');
      setModalMode('booking');
      return;
    }
    if (link.actionType === 'contact') {
      e.preventDefault();
      setModalMode('contact');
      return;
    }
    if (link.actionType === 'location') {
      e.preventDefault();
      setModalMode('location');
      return;
    }
    if (link.actionType === 'portfolio') {
      e.preventDefault();
      void trackAnalyticsEvent('portfolio_view', 'portfolio-section', 'Portfolio Gallery');
      setPortfolioOpen(true);
      return;
    }
    if (link.actionType === 'services') {
      e.preventDefault();
      const el = document.getElementById('services');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (link.actionType === 'promotions') {
      e.preventDefault();
      const el = document.getElementById('promotions');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        showNotice('No active special offers right now. Please check back soon.');
      }
      return;
    }

    const safeHref = sanitizeExternalUrl(link.url);
    if (!isValidHttpUrl(safeHref) && !safeHref.startsWith('mailto:') && !safeHref.startsWith('tel:')) {
      e.preventDefault();
      showNotice(`${link.title} link has not been configured yet.`);
    }
  };

  const handleSocialClick = (social: SocialLink) => {
    void trackAnalyticsEvent('link_click', `social-${social.platform}`, social.label);
  };

  const publicUrl = `${window.location.origin}/`;
  const linkGapClass =
    portal.appearance.spacing === 'compact'
      ? 'space-y-2.5'
      : portal.appearance.spacing === 'airy'
        ? 'space-y-4'
        : 'space-y-3';

  const bgImageUrl = portal.appearance.backgroundImageUrl;

  if (!loaded) {
    return <div className="min-h-dvh w-full ms-theme-canvas" />;
  }

  return (
    <div
      className="min-h-dvh w-full overflow-x-hidden pb-safe ms-theme-canvas"
      style={
        bgImageUrl
          ? {
              backgroundImage: `linear-gradient(180deg, var(--theme-surface) 0%, var(--theme-bg) 100%), url("${bgImageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed',
            }
          : undefined
      }
    >
      {/* Quiet Top-Right Share Control */}
      <div className="max-w-[440px] mx-auto px-4 pt-4 pb-1 flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          aria-label="Share M Studios"
          className="ms-glass-button inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-semibold min-h-[40px] whitespace-nowrap shrink-0"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-[var(--theme-accent)] text-[var(--theme-accent-text)] text-[14px] font-medium shadow-xl max-w-[90vw] text-center"
        >
          {notice}
        </div>
      )}

      {/* Centered Mobile-First M Studios Portal */}
      <main className="w-full max-w-[430px] mx-auto px-5 pt-2 pb-16 space-y-6">
        <section>
          <ProfileHeader
            portal={portal}
            onLocationClick={() => setModalMode('location')}
          />

          <div className="mt-4">
            <SocialIcons socials={portal.socials} onSocialClick={handleSocialClick} />
          </div>
        </section>

        {/* Featured Promotions (only shown when configured & enabled) */}
        {portal.appearance.showPromotions && activePromotions.length > 0 && (
          <section id="promotions" className="space-y-3.5">
            {activePromotions.map((promo) => {
              const safeUrl = sanitizeExternalUrl(promo.url);
              const isExternal = isValidHttpUrl(safeUrl);
              return (
                <GlassCard
                  key={promo.id}
                  opacity={portal.appearance.cardOpacity}
                  blur={portal.appearance.blurIntensity}
                  radius={portal.appearance.borderRadius}
                  className="overflow-hidden"
                >
                  {promo.bannerUrl && (
                    <img
                      src={promo.bannerUrl}
                      alt={promo.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-5 space-y-2">
                    <div className="text-[12px] font-semibold tracking-[0.14em] text-[var(--theme-gold)] uppercase">
                      Special Offer
                    </div>
                    <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)] leading-snug">
                      {promo.title}
                    </h2>
                    {promo.subtitle && (
                      <p className="text-[15px] text-[var(--theme-text-muted)] leading-relaxed">
                        {promo.subtitle}
                      </p>
                    )}
                    <div className="pt-1">
                      {isExternal ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            void trackAnalyticsEvent('link_click', promo.id, promo.title)
                          }
                          className="ms-primary-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[15px] font-semibold min-h-[48px]"
                        >
                          <span>{promo.ctaLabel || 'Learn More'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            void trackAnalyticsEvent('link_click', promo.id, promo.title);
                            setInitialService(promo.title);
                            setModalMode('booking');
                          }}
                          className="ms-primary-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[15px] font-semibold min-h-[48px]"
                        >
                          <span>{promo.ctaLabel || 'Inquire Now'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </section>
        )}

        {/* Stacked M Studios Buttons */}
        <section aria-label="M Studios Links" className={linkGapClass}>
          {activeLinks.map((link) => (
            <LinkButton
              key={link.id}
              link={link}
              appearance={portal.appearance}
              onActivate={handleLinkActivate}
            />
          ))}
        </section>

        {/* Photography Services (toggled in Admin) */}
        {portal.appearance.showServices && visibleServices.length > 0 && (
          <section id="services" className="pt-4 space-y-3.5">
            <div className="flex items-end justify-between gap-3 px-1">
              <div>
                <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)] leading-tight">
                  Photography Services
                </h2>
                <p className="text-[14px] text-[var(--theme-text-muted)] mt-0.5">
                  Crafted sessions tailored to your story
                </p>
              </div>
              <Link
                to="/services"
                className="text-[14px] font-semibold text-[var(--theme-text)] underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0 pb-0.5"
              >
                View all
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {visibleServices.map((service) => (
                <GlassCard
                  key={service.id}
                  opacity={portal.appearance.cardOpacity}
                  blur={portal.appearance.blurIntensity}
                  radius={Math.min(24, portal.appearance.borderRadius || 20)}
                  className="overflow-hidden flex flex-col"
                >
                  {service.thumbnailUrl && (
                    <div className="aspect-[16/10] w-full bg-[var(--theme-bg-alt)] overflow-hidden">
                      <img
                        src={service.thumbnailUrl}
                        alt={service.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[13px] text-[var(--theme-text-muted)]">
                        {service.category}
                        {service.price ? ` · ${service.price}` : ''}
                      </div>
                      <h3 className="font-brand-serif text-[21px] font-semibold text-[var(--theme-text)] mt-0.5 leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-[14px] text-[var(--theme-text-muted)] mt-1 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void trackAnalyticsEvent('service_click', service.id, service.title);
                        setInitialService(service.title);
                        setModalMode('booking');
                      }}
                      className="ms-primary-btn w-full px-4 py-2.5 rounded-xl text-[14px] font-semibold min-h-[44px]"
                    >
                      Inquire &amp; Book
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          </section>
        )}

        {/* Unified Portfolio Section with Photo / Video Line Divider */}
        {portal.appearance.showPortfolio && (
          <section id="portfolio" className="pt-2 space-y-4">
            <h2 className="text-[12px] font-semibold tracking-[0.18em] text-[var(--theme-text-muted)] text-center uppercase">
              Portfolio
            </h2>

            {visiblePhotos.length === 0 && visibleVideos.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--theme-surface)] border border-dashed border-[var(--theme-border-strong)] text-center space-y-1.5">
                <Camera className="w-5 h-5 mx-auto text-[var(--theme-text-muted)] opacity-75" />
                <p className="text-[13px] font-medium text-[var(--theme-text-muted)]">
                  Gallery updating soon
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visiblePhotos.length > 0 && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {visiblePhotos.slice(0, 9).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={item.title || 'Open portfolio photo'}
                          onClick={() => {
                            void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                            setLightboxItem(item);
                          }}
                          className="group relative aspect-square overflow-hidden rounded-xl bg-[var(--theme-bg-alt)] focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)]"
                        >
                          <PortfolioMediaTile
                            item={item}
                            compactPlay
                            imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                      ))}
                    </div>
                    {visiblePhotos.length > 9 && (
                      <div className="text-center pt-1">
                        <Link
                          to="/portfolio?tab=photos"
                          className="inline-flex items-center text-[13px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] underline underline-offset-4 min-h-[36px]"
                        >
                          View all photos
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {visiblePhotos.length > 0 && visibleVideos.length > 0 && (
                  <div className="border-t border-[var(--theme-border)]" aria-hidden="true" />
                )}

                {visibleVideos.length > 0 && (
                  <div id="videos" className="space-y-3">
                    <div
                      className={`grid gap-2.5 ${
                        visibleVideos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      }`}
                    >
                      {visibleVideos.slice(0, 6).map((item) => (
                        <div key={item.id} className="space-y-1.5">
                          <button
                            type="button"
                            aria-label={item.title || 'Play portfolio video'}
                            onClick={() => {
                              void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                              setLightboxItem(item);
                            }}
                            className="group relative w-full aspect-video overflow-hidden rounded-xl bg-[#161618] border border-[var(--theme-border)] focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)]"
                          >
                            <PortfolioMediaTile
                              item={item}
                              compactPlay
                              centerPlay
                              imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </button>
                          {!isGenericPortfolioTitle(item.title) && (
                            <p className="text-[12px] font-medium text-[var(--theme-text)] truncate px-0.5 text-center">
                              {item.title}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    {visibleVideos.length > 6 && (
                      <div className="text-center pt-1">
                        <Link
                          to="/portfolio?tab=videos"
                          className="inline-flex items-center text-[13px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] underline underline-offset-4 min-h-[36px]"
                        >
                          View all videos
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Client Reviews Section (Directly under Portfolio) */}
        {visibleReviews.length > 0 && (
          <section id="reviews" className="pt-5 border-t border-[var(--theme-border)] space-y-3.5">
            <h2 className="text-[12px] font-semibold tracking-[0.18em] text-[var(--theme-text-muted)] text-center uppercase">
              Client Reviews
            </h2>

            <div className="space-y-3.5">
              {(showAllReviews ? visibleReviews : visibleReviews.slice(0, 3)).map((rev) => (
                <ClientReviewCard
                  key={rev.id}
                  review={rev}
                  radius={portal.appearance.borderRadius || 24}
                />
              ))}
            </div>

            {visibleReviews.length > 3 && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllReviews((prev) => !prev)}
                  className="inline-flex items-center text-[13px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] underline underline-offset-4 min-h-[36px]"
                >
                  {showAllReviews
                    ? 'Show fewer reviews'
                    : `View all ${visibleReviews.length} reviews`}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Quiet Customizable Footer */}
        {portal.appearance.showFooter !== false &&
          (portal.appearance.footerShowTitle !== false ||
            portal.appearance.footerShowTagline !== false) && (() => {
            const titleFont = getFooterFontOption(portal.appearance.footerTitleFont, 'cormorant');
            const taglineFont = getFooterFontOption(
              portal.appearance.footerTaglineFont,
              'plus-jakarta'
            );
            return (
              <footer className="pt-8 border-t border-[var(--theme-border)] text-center space-y-2">
                {portal.appearance.footerShowTitle !== false && (
                  <div
                    className="text-[17px] sm:text-[18px] font-semibold text-[var(--theme-text)]"
                    style={{
                      fontFamily: titleFont.family,
                      letterSpacing: titleFont.letterSpacing,
                    }}
                  >
                    {portal.appearance.footerTitle?.trim() || portal.brandTitle || 'M Studios'}
                  </div>
                )}
                {portal.appearance.footerShowTagline !== false && (
                  <p
                    className="text-[12.5px] text-[var(--theme-text-muted)] uppercase"
                    style={{
                      fontFamily: taglineFont.family,
                      letterSpacing: taglineFont.letterSpacing || '0.12em',
                    }}
                  >
                    {portal.appearance.footerTagline?.trim() ||
                      portal.tagline ||
                      'Capturing moments. Creating memories.'}
                  </p>
                )}
              </footer>
            );
          })()}
      </main>

      <BookingContactModal
        mode={modalMode}
        portal={portal}
        initialService={initialService}
        onClose={() => setModalMode(null)}
      />

      <PortfolioGalleryModal
        open={portfolioOpen}
        onClose={() => setPortfolioOpen(false)}
        items={visiblePortfolio}
        onBookClick={() => setModalMode('booking')}
      />

      <ShareQrModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        publicUrl={publicUrl}
        businessName={portal.businessName}
      />

      {lightboxItem && (
        <PortfolioItemLightbox
          item={lightboxItem}
          onClose={() => setLightboxItem(null)}
        />
      )}
    </div>
  );
}
