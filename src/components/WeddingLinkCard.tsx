import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Loader2, Star } from 'lucide-react';
import { WeddingLink, WeddingTheme } from '../types/portal';
import { sanitizeExternalUrl } from '../utils/urlSafety';
import { getLinkCardStyle, resolveWeddingPalette } from '../utils/weddingThemeUtils';
import { resolveLinkIcon } from './IconResolver';

interface WeddingLinkCardProps {
  link: WeddingLink;
  theme: WeddingTheme;
  index?: number;
  compact?: boolean;
  previewMode?: boolean;
  onTrackClick?: (link: WeddingLink) => void;
}

export function WeddingLinkCard({
  link,
  theme,
  index = 0,
  compact = false,
  previewMode = false,
  onTrackClick,
}: WeddingLinkCardProps) {
  const [opening, setOpening] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const safeHref = sanitizeExternalUrl(link.url);
  const hasValidDest = safeHref.startsWith('http://') || safeHref.startsWith('https://');
  const palette = resolveWeddingPalette(theme);
  const cardStyle = getLinkCardStyle(theme, Boolean(link.featured));

  const linkTypeLabels: Record<WeddingLink['linkType'], string> = {
    'google-drive': 'Google Drive',
    website: 'Website',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
  };
  const linkTypeDefaultIcons: Record<WeddingLink['linkType'], string> = {
    'google-drive': 'GoogleDrive',
    website: 'Globe',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
  };
  const linkLabel = linkTypeLabels[link.linkType] || 'Website';
  const defaultIcon = linkTypeDefaultIcons[link.linkType] || 'Globe';
  const hasCustomIcon = Boolean(link.iconUrl) && !iconFailed;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (previewMode || !hasValidDest) {
      e.preventDefault();
      return;
    }
    setOpening(true);
    onTrackClick?.(link);
    window.setTimeout(() => setOpening(false), 900);
  };

  return (
    <motion.a
      href={hasValidDest ? safeHref : '#'}
      target={hasValidDest ? '_blank' : undefined}
      rel={hasValidDest ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      initial={compact ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        delay: compact ? 0 : Math.min(index * 0.06, 0.36),
        ease: [0.16, 1, 0.3, 1],
      }}
      style={cardStyle}
      className={`ms-wedding-link-card group w-full flex items-center justify-between gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
        compact ? 'px-3.5 py-3 min-h-[56px]' : 'px-4 sm:px-5 py-3.5 sm:py-4 min-h-[68px]'
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div
          style={{
            borderColor: `${palette.accent}66`,
            color: palette.subtleText,
            background: palette.dark
              ? 'linear-gradient(135deg, rgba(44,44,50,0.95), rgba(26,26,31,0.95))'
              : 'linear-gradient(135deg, #FFFDF9, #EFE5D5)',
          }}
          className={`shrink-0 overflow-hidden flex items-center justify-center border shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform group-hover:scale-[1.03] ${
            compact ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl'
          }`}
        >
          {hasCustomIcon ? (
            <img
              src={link.iconUrl}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setIconFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            resolveLinkIcon(
              link.icon || defaultIcon,
              compact ? 'w-4 h-4' : 'w-[19px] h-[19px]'
            )
          )}
        </div>

        <div className="min-w-0 flex-1 py-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              style={{ color: palette.text }}
              className={`font-semibold tracking-[0.015em] leading-snug break-words ${
                compact ? 'text-xs' : 'text-[14px] sm:text-[15px]'
              }`}
            >
              {link.title}
            </span>
            {link.featured && (
              <Star
                className="w-3 h-3 shrink-0 fill-current"
                style={{ color: palette.accent }}
                aria-label="Featured link"
              />
            )}
            <span
              className={`font-medium shrink-0 ${
                compact ? 'text-[10px]' : 'text-[11px]'
              }`}
              style={{ color: palette.accent }}
            >
              {linkLabel}
            </span>
          </div>
          {link.description && (
            <p
              style={{ color: palette.subtleText }}
              className={`mt-0.5 leading-[1.4] break-words whitespace-normal ${
                compact ? 'text-[10.5px]' : 'text-xs'
              }`}
            >
              {link.description}
            </p>
          )}
        </div>
      </div>

      <span
        style={{ color: palette.accent }}
        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center group-hover:translate-x-0.5 transition-all"
        aria-hidden="true"
      >
        {opening ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <ArrowUpRight className="w-4 h-4" />
        )}
      </span>
    </motion.a>
  );
}
