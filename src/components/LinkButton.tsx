import React, { useState } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import {
  AppearanceSettings,
  LinkAnimationType,
  LinkEdgeLightType,
  PortalLink,
} from '../types/portal';
import { sanitizeExternalUrl } from '../utils/urlSafety';
import { getLinkIconColors, resolveLinkIcon } from './IconResolver';

export const LINK_EDGE_LIGHT_OPTIONS: {
  value: LinkEdgeLightType;
  label: string;
  hint: string;
}[] = [
  { value: 'none', label: 'None', hint: 'Off' },
  { value: 'running-gold', label: 'Champagne', hint: 'Dual gold beam' },
  { value: 'running-white', label: 'Starlight', hint: 'Crisp white arc' },
  { value: 'running-aurora', label: 'Aurora', hint: 'Pastel mist arc' },
  { value: 'running-ocean', label: 'Ocean Ice', hint: 'Cool blue beams' },
  { value: 'running-rose', label: 'Rose Gold', hint: 'Blush & gold' },
  { value: 'neon-pulse', label: 'Neon Glow', hint: 'Breathing border' },
  { value: 'rainbow-prism', label: 'Prism', hint: 'Soft spectrum' },
  { value: 'spark-chase', label: 'Twin Sparks', hint: '4 chasing glints' },
];

export const LINK_ANIMATION_OPTIONS: {
  value: LinkAnimationType;
  label: string;
  hint: string;
}[] = [
  { value: 'none', label: 'None', hint: 'Static' },
  { value: 'breathe', label: 'Breathe', hint: 'Soft scale' },
  { value: 'wiggle', label: 'Wiggle', hint: 'Gentle tilt' },
  { value: 'float', label: 'Float', hint: 'Slow lift' },
  { value: 'shimmer', label: 'Shimmer', hint: 'Light sheen' },
  { value: 'glow', label: 'Aura', hint: 'Shadow bloom' },
  { value: 'pulse', label: 'Pulse', hint: 'Heartbeat' },
  { value: 'bounce', label: 'Bounce', hint: 'Soft hop' },
  { value: 'sway', label: 'Sway', hint: 'Side drift' },
];

const LINK_ANIMATION_CLASSES: Record<LinkAnimationType, string> = {
  none: '',
  breathe: 'ms-link-anim-breathe',
  wiggle: 'ms-link-anim-wiggle',
  float: 'ms-link-anim-float',
  shimmer: '',
  glow: 'ms-link-anim-glow',
  pulse: 'ms-link-anim-pulse',
  bounce: 'ms-link-anim-bounce',
  sway: 'ms-link-anim-sway',
};

interface LinkButtonProps {
  link: PortalLink;
  appearance: AppearanceSettings;
  compact?: boolean;
  forceAnimate?: boolean;
  onActivate: (link: PortalLink, e: React.MouseEvent) => void;
}

export function LinkButton({
  link,
  appearance,
  compact = false,
  forceAnimate = false,
  onActivate,
}: LinkButtonProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const styleType = link.style || appearance.defaultButtonStyle || 'premium-glass';
  const radius = Math.min(28, Math.max(12, appearance.borderRadius || 22));
  const blur = Math.min(36, Math.max(6, appearance.blurIntensity ?? 20));
  const isLegacyRunning = (link.animation as string) === 'running-light';
  const edgeLightKey: LinkEdgeLightType = link.edgeLight || (isLegacyRunning ? 'running-gold' : 'none');
  const animationKey: LinkAnimationType = isLegacyRunning ? 'none' : link.animation || 'none';
  const animationsActive = forceAnimate || appearance.animationsEnabled !== false;
  const animationClass = animationsActive ? LINK_ANIMATION_CLASSES[animationKey] || '' : '';
  const showShimmer = animationsActive && animationKey === 'shimmer';
  const showEdgeLight = animationsActive && edgeLightKey !== 'none';

  const safeHref = sanitizeExternalUrl(link.url);
  const hasRealExternalUrl =
    link.actionType === 'external' &&
    (safeHref.startsWith('http://') || safeHref.startsWith('https://'));

  const isFeatured = styleType === 'featured-promo';
  const isOutline = styleType === 'minimal-outline';
  const hasThumb = Boolean(link.thumbnailUrl) && !thumbFailed;
  const isUnconfiguredExternal = link.actionType === 'external' && !hasRealExternalUrl;

  const inlineStyle: React.CSSProperties = isFeatured
    ? {
        borderRadius: `${radius}px`,
        backgroundColor: 'var(--theme-accent)',
        color: 'var(--theme-accent-text)',
        borderColor: 'var(--theme-accent)',
        boxShadow: 'var(--theme-shadow)',
      }
    : isOutline
      ? {
          borderRadius: `${radius}px`,
          backgroundColor: 'transparent',
          color: 'var(--theme-text)',
          borderColor: 'var(--theme-border-strong)',
        }
      : {
          borderRadius: `${radius}px`,
          backgroundColor: 'var(--theme-surface-strong)',
          color: 'var(--theme-text)',
          borderColor: 'var(--theme-border-strong)',
          boxShadow: 'var(--theme-shadow)',
          backdropFilter: `blur(${blur}px) saturate(135%)`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(135%)`,
        };

  return (
    <a
      href={hasRealExternalUrl ? safeHref : '#'}
      target={hasRealExternalUrl && link.openInNewTab ? '_blank' : undefined}
      rel={hasRealExternalUrl && link.openInNewTab ? 'noopener noreferrer' : undefined}
      onClick={(e) => onActivate(link, e)}
      style={inlineStyle}
      className={`group relative w-full flex items-center justify-between gap-3 border transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] focus-visible:outline-offset-2 ${
        compact ? 'px-3.5 py-2.5 min-h-[54px]' : 'px-4 py-3.5 min-h-[64px]'
      } ${isUnconfiguredExternal ? 'opacity-75' : ''} ${animationClass}`}
    >
      {showShimmer && (
        <span
          aria-hidden="true"
          className="ms-shimmer-layer"
          style={{ borderRadius: `${radius}px` }}
        />
      )}

      {showEdgeLight && (
        <span
          aria-hidden="true"
          className={`ms-edge-light-wrap ms-edge-light-${edgeLightKey}`}
          style={{ borderRadius: `${radius}px` }}
        >
          <span className="ms-edge-light-ring">
            <span className="ms-edge-light-beam" />
          </span>
        </span>
      )}

      <div className="flex items-center gap-3 min-w-0 flex-1 relative z-[3]">
        {styleType === 'image-thumbnail' && hasThumb ? (
          <div
            className={`shrink-0 overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-bg-alt)] ${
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
            }`}
            style={{
              backgroundColor: isFeatured
                ? 'rgba(255,255,255,0.94)'
                : getLinkIconColors(link.icon).softBg,
              boxShadow: isFeatured ? '0 2px 8px -2px rgba(0,0,0,0.2)' : undefined,
            }}
          >
            {resolveLinkIcon(link.icon, compact ? 'w-4 h-4' : 'w-[19px] h-[19px]')}
          </div>
        )}

        <div className="min-w-0 text-left flex-1">
          <div
            className={`font-semibold tracking-[0.03em] leading-snug truncate ${
              compact ? 'text-[13px]' : 'text-[15px] sm:text-[15.5px]'
            }`}
            style={{ color: isFeatured ? 'var(--theme-accent-text)' : 'var(--theme-text)' }}
          >
            {link.title}
          </div>
          {link.description && (
            <div
              className={`mt-0.5 leading-snug truncate ${
                compact ? 'text-[11px]' : 'text-[12.5px] sm:text-[13px]'
              }`}
              style={{
                color: isFeatured ? 'var(--theme-accent-text)' : 'var(--theme-text-muted)',
                opacity: isFeatured ? 0.88 : 1,
              }}
            >
              {link.description}
            </div>
          )}
        </div>
      </div>

      <span
        className="shrink-0 relative z-[3] transition-transform duration-200 group-hover:translate-x-0.5"
        style={{ color: isFeatured ? 'var(--theme-accent-text)' : 'var(--theme-text-muted)' }}
        aria-hidden="true"
      >
        {hasRealExternalUrl ? (
          <ArrowUpRight className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        ) : (
          <ChevronRight className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        )}
      </span>
    </a>
  );
}
