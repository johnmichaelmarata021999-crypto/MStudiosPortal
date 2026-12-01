import React, { useState } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { AppearanceSettings, PortalLink } from '../types/portal';
import { sanitizeExternalUrl } from '../utils/urlSafety';
import { resolveLinkIcon } from './IconResolver';

interface LinkButtonProps {
  link: PortalLink;
  appearance: AppearanceSettings;
  compact?: boolean;
  onActivate: (link: PortalLink, e: React.MouseEvent) => void;
}

export function LinkButton({
  link,
  appearance,
  compact = false,
  onActivate,
}: LinkButtonProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const styleType = link.style || appearance.defaultButtonStyle || 'standard-glass';
  const radius = Math.min(28, Math.max(12, appearance.borderRadius || 20));
  const blur = Math.min(36, Math.max(4, appearance.blurIntensity ?? 20));
  const alpha = Math.min(0.95, Math.max(0.35, (appearance.cardOpacity ?? 74) / 100));

  const safeHref = sanitizeExternalUrl(link.url);
  const isExternal = link.actionType === 'external' && safeHref.startsWith('http');

  const getStyleProps = (): { className: string; inlineStyle: React.CSSProperties } => {
    switch (styleType) {
      case 'featured-promo':
        return {
          className:
            'text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_34px_-12px_rgba(9,9,11,0.45)] hover:brightness-110',
          inlineStyle: {
            borderRadius: `${radius}px`,
            background: 'linear-gradient(135deg, rgba(9,9,11,0.95) 0%, rgba(24,24,27,0.9) 100%)',
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
          },
        };
      case 'minimal-outline':
        return {
          className:
            'text-[#09090B] border border-black/20 hover:border-black/40 hover:bg-white/65 shadow-[0_6px_18px_-10px_rgba(9,9,11,0.12)]',
          inlineStyle: {
            borderRadius: `${radius}px`,
            background: `rgba(255, 255, 255, ${Math.max(0.28, alpha - 0.3)})`,
            backdropFilter: `blur(${Math.max(8, blur - 6)}px)`,
            WebkitBackdropFilter: `blur(${Math.max(8, blur - 6)}px)`,
          },
        };
      case 'premium-glass':
        return {
          className:
            'text-[#09090B] border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(9,9,11,0.05),0_14px_32px_-12px_rgba(9,9,11,0.18),0_0_0_1px_rgba(9,9,11,0.08)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_34px_-12px_rgba(9,9,11,0.24),0_0_0_1px_rgba(9,9,11,0.16)]',
          inlineStyle: {
            borderRadius: `${radius}px`,
            background: `linear-gradient(135deg, rgba(255,255,255,${Math.min(0.92, alpha + 0.14)}) 0%, rgba(250,250,251,${alpha}) 55%, rgba(244,244,246,${Math.max(0.4, alpha - 0.1)}) 100%)`,
            backdropFilter: `blur(${blur}px) saturate(150%)`,
            WebkitBackdropFilter: `blur(${blur}px) saturate(150%)`,
          },
        };
      case 'image-thumbnail':
      case 'standard-glass':
      default:
        return {
          className:
            'text-[#09090B] border border-black/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_24px_-10px_rgba(9,9,11,0.14)] hover:border-black/25',
          inlineStyle: {
            borderRadius: `${radius}px`,
            background: `linear-gradient(135deg, rgba(255,255,255,${Math.min(0.9, alpha + 0.08)}) 0%, rgba(244,244,246,${Math.max(0.35, alpha - 0.08)}) 100%)`,
            backdropFilter: `blur(${blur}px) saturate(135%)`,
            WebkitBackdropFilter: `blur(${blur}px) saturate(135%)`,
          },
        };
    }
  };

  const { className: variantClass, inlineStyle } = getStyleProps();
  const isDarkBtn = styleType === 'featured-promo';
  const hasThumb = Boolean(link.thumbnailUrl) && !thumbFailed;

  return (
    <a
      href={isExternal ? safeHref : '#'}
      target={isExternal && link.openInNewTab ? '_blank' : undefined}
      rel={isExternal && link.openInNewTab ? 'noopener noreferrer' : undefined}
      onClick={(e) => onActivate(link, e)}
      style={inlineStyle}
      className={`group w-full flex items-center justify-between gap-3.5 transition-all duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F6] ${
        compact ? 'px-3.5 py-2.5 min-h-[52px]' : 'px-4 py-3.5 min-h-[62px]'
      } ${variantClass}`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {styleType === 'image-thumbnail' && hasThumb ? (
          <div
            className={`shrink-0 overflow-hidden border border-black/10 bg-[#F4F4F6] ${
              compact ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl'
            }`}
          >
            <img
              src={link.thumbnailUrl}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ) : (
          <div
            className={`shrink-0 flex items-center justify-center rounded-xl transition-colors ${
              compact ? 'w-9 h-9' : 'w-11 h-11'
            } ${
              isDarkBtn
                ? 'bg-white/15 text-white'
                : 'bg-white/90 border border-black/10 text-[#09090B]'
            }`}
          >
            {resolveLinkIcon(link.icon, compact ? 'w-4 h-4' : 'w-[18px] h-[18px]')}
          </div>
        )}

        <div className="min-w-0 text-left flex-1">
          <div
            className={`font-semibold tracking-[0.04em] truncate ${
              compact ? 'text-xs' : 'text-[13.5px] sm:text-sm'
            } ${isDarkBtn ? 'text-white' : 'text-[#09090B]'}`}
          >
            {link.title}
          </div>
          {link.description && (
            <div
              className={`truncate mt-0.5 ${
                compact ? 'text-[10.5px]' : 'text-xs'
              } ${isDarkBtn ? 'text-zinc-300' : 'text-[#52525B]'}`}
            >
              {link.description}
            </div>
          )}
        </div>
      </div>

      <span
        className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
          isDarkBtn ? 'text-white/90' : 'text-[#52525B]'
        }`}
        aria-hidden="true"
      >
        {isExternal ? (
          <ArrowUpRight className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </span>
    </a>
  );
}
