import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Share2, X } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { isFirebaseConfigured } from '../services/firebase';
import { subscribePublishedPortal } from '../services/portalService';
import { PortfolioItem, PortalLink, PortalState, SocialLink } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { isValidHttpUrl, sanitizeExternalUrl } from '../utils/urlSafety';
import { BookingContactModal } from '../components/BookingContactModal';
import { GlassCard } from '../components/GlassCard';
import { LinkButton } from '../components/LinkButton';
import { PortfolioGalleryModal } from '../components/PortfolioGalleryModal';
import { ProfileHeader } from '../components/ProfileHeader';
import { ShareQrModal } from '../components/ShareQrModal';
import { SocialIcons } from '../components/SocialIcons';

export function PublicLandingPage() {
  const [portal, setPortal] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [loaded, setLoaded] = useState(!isFirebaseConfigured);
  const [modalMode, setModalMode] = useState<'booking' | 'contact' | 'location' | null>(null);
  const [initialService, setInitialService] = useState('');
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);
  const viewTrackedRef = useRef(false);

  useEffect(() => {
    const unsub = subscribePublishedPortal(
      (publishedState) => {
        setPortal(publishedState);
        setLoaded(true);
      },
      (err) => {
        console.error('Portal subscription notice:', err.message);
        setLoaded(true);
      }
    );
    return () => unsub();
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
        .filter((p) => p.visible !== false && Boolean(p.imageUrl))
        .sort((a, b) => a.order - b.order),
    [portal.portfolio]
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
  const animationsClass = portal.appearance.animationsEnabled !== false ? 'ms-animate-in' : '';
  const linkGapClass =
    portal.appearance.spacing === 'compact'
      ? 'space-y-2.5'
      : portal.appearance.spacing === 'airy'
        ? 'space-y-4'
        : 'space-y-3';

  const bgImageUrl = portal.appearance.backgroundImageUrl;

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
      <main className="w-full max-w-[440px] mx-auto px-5 pt-2 pb-16 space-y-6">
        <section className={animationsClass}>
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
          <section id="promotions" className={`space-y-3.5 ${animationsClass}`}>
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
        <section aria-label="M Studios Links" className={`${linkGapClass} ${animationsClass}`}>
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
          <section id="services" className={`pt-4 space-y-3.5 ${animationsClass}`}>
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

        {/* Selected Portfolio (toggled in Admin) */}
        {portal.appearance.showPortfolio && (
          <section id="portfolio" className={`pt-4 space-y-3.5 ${animationsClass}`}>
            <div className="flex items-end justify-between gap-3 px-1">
              <div>
                <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)] leading-tight">
                  Selected Portfolio
                </h2>
                <p className="text-[14px] text-[var(--theme-text-muted)] mt-0.5">
                  Our curated photography archive
                </p>
              </div>
              <Link
                to="/portfolio"
                className="text-[14px] font-semibold text-[var(--theme-text)] underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0 pb-0.5"
              >
                Full gallery
              </Link>
            </div>

            {visiblePortfolio.length === 0 ? (
              <GlassCard
                opacity={portal.appearance.cardOpacity}
                blur={portal.appearance.blurIntensity}
                radius={portal.appearance.borderRadius}
                className="p-7 text-center space-y-2"
              >
                <div className="w-11 h-11 rounded-2xl mx-auto bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)]">
                  <Camera className="w-5 h-5" />
                </div>
                <p className="font-brand-serif text-[22px] font-semibold text-[var(--theme-text)]">
                  Gallery Updating Soon
                </p>
                <p className="text-[14px] text-[var(--theme-text-muted)] max-w-[34ch] mx-auto leading-relaxed">
                  Authentic M Studios photographs will appear here as soon as new collections are published.
                </p>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {visiblePortfolio.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      void trackAnalyticsEvent('portfolio_view', item.id, item.title);
                      setLightboxItem(item);
                    }}
                    className={`group relative overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] text-left focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
                      item.aspectRatio === 'landscape'
                        ? 'col-span-2 aspect-[16/10]'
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
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white">
                      <div className="text-[13px] font-semibold truncate">{item.title}</div>
                      <div className="text-[11.5px] text-white/85 truncate">{item.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Quiet Customizable Footer */}
        {portal.appearance.showFooter !== false && (
          <footer className="pt-8 border-t border-[var(--theme-border)] text-center space-y-2">
            {portal.appearance.footerShowTitle !== false && (
              <div className="font-brand-serif text-[20px] font-semibold text-[var(--theme-text)] tracking-wide">
                {portal.appearance.footerTitle?.trim() || portal.brandTitle || 'M Studios'}
              </div>
            )}
            {portal.appearance.footerShowTagline !== false && (
              <p className="text-[12.5px] tracking-[0.12em] text-[var(--theme-text-muted)] uppercase">
                {portal.appearance.footerTagline?.trim() ||
                  portal.tagline ||
                  'Capturing moments. Creating memories.'}
              </p>
            )}
            {(portal.appearance.footerShowServices !== false ||
              portal.appearance.footerShowPortfolio !== false ||
              portal.appearance.footerShowShareQr !== false) && (
              <div className="pt-1 flex flex-wrap items-center justify-center gap-4 text-[14px] text-[var(--theme-text-muted)]">
                {portal.appearance.footerShowServices !== false && (
                  <Link
                    to="/services"
                    className="hover:text-[var(--theme-text)] min-h-[40px] inline-flex items-center"
                  >
                    Services
                  </Link>
                )}
                {portal.appearance.footerShowPortfolio !== false && (
                  <Link
                    to="/portfolio"
                    className="hover:text-[var(--theme-text)] min-h-[40px] inline-flex items-center"
                  >
                    Portfolio
                  </Link>
                )}
                {portal.appearance.footerShowShareQr !== false && (
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="hover:text-[var(--theme-text)] min-h-[40px] inline-flex items-center"
                  >
                    Share QR
                  </button>
                )}
              </div>
            )}
          </footer>
        )}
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
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            aria-label="Close photograph"
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxItem.imageUrl}
            alt={lightboxItem.title}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[78vh] max-w-full object-contain rounded-2xl shadow-2xl"
          />
          <div className="mt-4 text-center text-white">
            <h3 className="font-brand-serif text-2xl font-medium">{lightboxItem.title}</h3>
            <p className="text-[14px] text-white/80 mt-1">
              {lightboxItem.category}
              {lightboxItem.caption ? ` · ${lightboxItem.caption}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
