import React, { useState } from 'react';
import { Camera, Monitor, Smartphone } from 'lucide-react';
import { PortalState } from '../types/portal';
import { getPortfolioMediaType, hasPortfolioMedia } from '../utils/portfolioMedia';
import { getThemeInlineStyle } from '../utils/themes';
import { getFooterFontOption } from '../utils/fonts';
import { ProfileHeader } from './ProfileHeader';
import { SocialIcons } from './SocialIcons';
import { LinkButton } from './LinkButton';
import { ClientReviewCard } from './ClientReviewCard';
import { GlassCard } from './GlassCard';
import { PortfolioMediaTile } from './PortfolioMediaDisplay';

interface MobilePreviewProps {
  draft: PortalState;
}

export function MobilePreview({ draft }: MobilePreviewProps) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');

  const activeLinks = [...draft.links]
    .filter((l) => l.enabled)
    .sort((a, b) => a.order - b.order);

  const visibleServices = [...draft.services]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const visiblePortfolio = [...draft.portfolio]
    .filter((p) => p.visible !== false && hasPortfolioMedia(p))
    .sort((a, b) => a.order - b.order);
  const visiblePhotos = visiblePortfolio.filter((p) => getPortfolioMediaType(p) === 'photo');
  const visibleVideos = visiblePortfolio.filter((p) => getPortfolioMediaType(p) === 'film');
  const visibleReviews = [...(draft.reviews || [])]
    .filter((r) => r.visible !== false && (r.quote || '').trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const today = new Date().toISOString().slice(0, 10);
  const visiblePromos = draft.promotions.filter((p) => {
    if (!p.visible) return false;
    if (p.startDate && today < p.startDate) return false;
    if (p.endDate && today > p.endDate) return false;
    return true;
  });

  const gapClass =
    draft.appearance.spacing === 'compact'
      ? 'space-y-2'
      : draft.appearance.spacing === 'airy'
        ? 'space-y-3.5'
        : 'space-y-2.5';

  const bgUrl = draft.appearance.backgroundImageUrl;
  const themeVars = getThemeInlineStyle(draft.appearance.themeId) as React.CSSProperties;

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full mb-3 px-1">
        <span className="text-[14px] font-semibold text-[var(--theme-text-muted)]">
          Live Preview
        </span>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface-strong)] border border-[var(--theme-border)]">
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors min-h-[36px] ${
              device === 'mobile'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors min-h-[36px] ${
              device === 'desktop'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>
      </div>

      <div
        className={`relative border-[8px] shadow-[0_26px_60px_-18px_rgba(0,0,0,0.34)] overflow-hidden transition-all duration-300 ms-theme-canvas ${
          device === 'mobile'
            ? 'w-[330px] h-[660px] rounded-[42px]'
            : 'w-full max-w-[560px] h-[620px] rounded-[24px]'
        }`}
        style={{
          ...themeVars,
          borderColor: 'var(--theme-accent)',
          backgroundImage: bgUrl
            ? `linear-gradient(var(--theme-surface), var(--theme-surface)), url("${bgUrl}")`
            : undefined,
          backgroundSize: bgUrl ? 'cover' : undefined,
          backgroundPosition: bgUrl ? 'center' : undefined,
        }}
      >
        {device === 'mobile' && (
          <div
            className="sticky top-2 z-20 mx-auto w-24 h-5 rounded-full pointer-events-none"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          />
        )}

        <div className="h-full overflow-y-auto ms-no-scrollbar px-4 pt-4 pb-10 space-y-5">
          <ProfileHeader portal={draft} compact={device === 'mobile'} />

          <SocialIcons socials={draft.socials} compact />

          {draft.appearance.showPromotions && visiblePromos.length > 0 && (
            <GlassCard
              opacity={draft.appearance.cardOpacity}
              blur={draft.appearance.blurIntensity}
              radius={draft.appearance.borderRadius}
              className="overflow-hidden"
            >
              {visiblePromos[0].bannerUrl && (
                <img
                  src={visiblePromos[0].bannerUrl}
                  alt={visiblePromos[0].title}
                  className="w-full h-24 object-cover"
                />
              )}
              <div className="p-3.5">
                <div className="text-[11px] tracking-[0.12em] uppercase text-[var(--theme-text-muted)] font-semibold">
                  Featured Promotion
                </div>
                <div className="font-brand-serif text-lg font-semibold text-[var(--theme-text)] mt-0.5">
                  {visiblePromos[0].title}
                </div>
                <p className="text-[12px] text-[var(--theme-text-muted)] mt-1 line-clamp-2">
                  {visiblePromos[0].subtitle}
                </p>
              </div>
            </GlassCard>
          )}

          <div className={gapClass}>
            {activeLinks.map((link) => (
              <LinkButton
                key={link.id}
                link={link}
                appearance={draft.appearance}
                compact
                onActivate={(_l, e) => e.preventDefault()}
              />
            ))}
          </div>

          {draft.appearance.showServices && visibleServices.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--theme-text-muted)] text-center uppercase">
                Photography Services
              </div>
              <div className="grid grid-cols-2 gap-2">
                {visibleServices.slice(0, 4).map((srv) => (
                  <div
                    key={srv.id}
                    className="p-2.5 rounded-xl bg-[var(--theme-surface-strong)] border border-[var(--theme-border)] text-left"
                  >
                    <div className="text-[12px] font-semibold text-[var(--theme-text)] truncate">
                      {srv.title}
                    </div>
                    {srv.price && (
                      <div className="text-[11px] text-[var(--theme-text-muted)] mt-0.5 truncate">
                        {srv.price}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {draft.appearance.showPortfolio && (
            <div className="pt-2 space-y-3">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--theme-text-muted)] text-center uppercase">
                Portfolio
              </div>
              {visiblePhotos.length === 0 && visibleVideos.length === 0 ? (
                <div className="p-4 rounded-xl bg-[var(--theme-surface)] border border-dashed border-[var(--theme-border-strong)] text-center text-[11px] text-[var(--theme-text-muted)] flex flex-col items-center gap-1">
                  <Camera className="w-4 h-4 opacity-70" />
                  <span>Add photos &amp; video links</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {visiblePhotos.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5">
                      {visiblePhotos.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="relative aspect-square rounded-lg overflow-hidden bg-[var(--theme-bg-alt)]"
                        >
                          <PortfolioMediaTile
                            item={item}
                            compactPlay
                            imgClassName="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {visiblePhotos.length > 0 && visibleVideos.length > 0 && (
                    <div className="border-t border-[var(--theme-border)]" aria-hidden="true" />
                  )}

                  {visibleVideos.length > 0 && (
                    <div
                      className={`grid gap-1.5 ${
                        visibleVideos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      }`}
                    >
                      {visibleVideos.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          className="relative aspect-video rounded-lg overflow-hidden bg-[#161618]"
                        >
                          <PortfolioMediaTile
                            item={item}
                            compactPlay
                            centerPlay
                            imgClassName="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {visibleReviews.length > 0 && (
            <div className="pt-4 border-t border-[var(--theme-border)] space-y-2.5">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--theme-text-muted)] text-center uppercase">
                Client Reviews
              </div>
              <div className="space-y-2.5">
                {visibleReviews.slice(0, 2).map((rev) => (
                  <ClientReviewCard
                    key={rev.id}
                    review={rev}
                    compact
                    radius={draft.appearance.borderRadius || 20}
                  />
                ))}
              </div>
            </div>
          )}

          {draft.appearance.showFooter !== false &&
            (draft.appearance.footerShowTitle !== false ||
              draft.appearance.footerShowTagline !== false) && (() => {
              const titleFont = getFooterFontOption(draft.appearance.footerTitleFont, 'cormorant');
              const taglineFont = getFooterFontOption(
                draft.appearance.footerTaglineFont,
                'plus-jakarta'
              );
              return (
                <footer className="pt-6 border-t border-[var(--theme-border)] text-center space-y-1.5">
                  {draft.appearance.footerShowTitle !== false && (
                    <div
                      className="text-[14px] font-semibold text-[var(--theme-text)]"
                      style={{
                        fontFamily: titleFont.family,
                        letterSpacing: titleFont.letterSpacing,
                      }}
                    >
                      {draft.appearance.footerTitle?.trim() || draft.brandTitle || 'M Studios'}
                    </div>
                  )}
                  {draft.appearance.footerShowTagline !== false && (
                    <p
                      className="text-[10.5px] text-[var(--theme-text-muted)] uppercase"
                      style={{
                        fontFamily: taglineFont.family,
                        letterSpacing: taglineFont.letterSpacing || '0.12em',
                      }}
                    >
                      {draft.appearance.footerTagline?.trim() ||
                        draft.tagline ||
                        'Capturing moments. Creating memories.'}
                    </p>
                  )}
                </footer>
              );
            })()}
        </div>
      </div>
    </div>
  );
}
