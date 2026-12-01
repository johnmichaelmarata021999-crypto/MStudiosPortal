import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { WeddingPortal } from '../types/portal';
import {
  getHeadingFontClass,
  getHeroGlassStyle,
  resolveWeddingPalette,
} from '../utils/weddingThemeUtils';
import { WeddingLinkCard } from './WeddingLinkCard';
import { WeddingMonogram } from './WeddingMonogram';
import { WeddingPhotoGallery } from './WeddingPhotoGallery';

interface WeddingMobilePreviewProps {
  portal: WeddingPortal;
}

const DEFAULT_BACKDROP_PHOTO = '/src/assets/images/portfolio_wedding_editorial_1796139901557.jpg';

export function WeddingMobilePreview({ portal }: WeddingMobilePreviewProps) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');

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
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full mb-3 px-1">
        <span className="text-xs font-semibold tracking-wider uppercase text-[#52525B]">
          Live Preview
        </span>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/80 border border-black/10">
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              device === 'mobile'
                ? 'bg-[#09090B] text-white'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>iPhone</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              device === 'desktop'
                ? 'bg-[#09090B] text-white'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>
      </div>

      <div
        className={`relative border-[8px] border-[#09090B] shadow-[0_26px_60px_-18px_rgba(9,9,11,0.35)] overflow-hidden transition-all duration-300 ${
          device === 'mobile'
            ? 'w-[330px] h-[660px] rounded-[44px]'
            : 'w-full max-w-[540px] h-[620px] rounded-[24px]'
        }`}
        style={{ backgroundColor: palette.bg }}
      >
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 pointer-events-none transition-all duration-300"
          style={{
            opacity: palette.backdropOpacity,
            filter: `blur(${Math.max(8, Math.round(palette.backdropBlur * 0.8))}px) saturate(0.85)`,
          }}
        />

        {device === 'mobile' && (
          <div className="sticky top-2 z-20 mx-auto w-24 h-5 rounded-full bg-[#09090B] pointer-events-none" />
        )}

        <div className="relative z-10 h-full overflow-y-auto px-4 pt-5 pb-10 space-y-3.5">
          <div style={heroStyle} className="p-5 text-center">
            {palette.showMonogram && (
              <WeddingMonogram
                monogramText={portal.monogramText}
                imageUrl={portal.monogramImageUrl}
                className="w-18 h-18 mx-auto mb-3"
              />
            )}
            <p
              style={{ color: palette.accent }}
              className="font-brand-serif italic text-xs"
            >
              The Wedding Celebration of
            </p>
            <h2
              style={{ color: palette.text }}
              className={`mt-1 ${headingFont} text-xl font-semibold leading-tight`}
            >
              {portal.coupleName}
            </h2>
            {portal.weddingDate && (
              <div
                style={{ color: palette.accent }}
                className="mt-2 inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.28em]"
              >
                <span className="w-5 h-px" style={{ backgroundColor: `${palette.accent}88` }} />
                <span>{portal.weddingDate}</span>
                <span className="w-5 h-px" style={{ backgroundColor: `${palette.accent}88` }} />
              </div>
            )}
            {portal.welcomeMessage && (
              <p
                style={{ color: palette.mutedText }}
                className="mt-2.5 text-[11px] leading-relaxed"
              >
                {portal.welcomeMessage}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            {visibleLinks.length === 0 && visiblePhotos.length === 0 ? (
              <div
                style={{ ...heroStyle, color: palette.subtleText }}
                className="p-4 text-center text-[11px]"
              >
                Add links or upload photos to preview them here.
              </div>
            ) : (
              visibleLinks.map((link, idx) => (
                <WeddingLinkCard
                  key={link.id}
                  link={link}
                  theme={portal.theme}
                  index={idx}
                  compact
                  previewMode
                />
              ))
            )}
          </div>

          {visiblePhotos.length > 0 && (
            <WeddingPhotoGallery
              photos={visiblePhotos}
              theme={portal.theme}
              compact
              previewMode
            />
          )}

          <div
            style={{ color: palette.accent }}
            className="pt-2 text-center font-brand-serif italic text-xs"
          >
            {portal.footerText || 'Curated by M Studios'}
          </div>
        </div>
      </div>
    </div>
  );
}
