import React from 'react';
import { SocialLink } from '../types/portal';
import { isValidHttpUrl, sanitizeExternalUrl } from '../utils/urlSafety';
import { resolveSocialIcon } from './IconResolver';

interface SocialIconsProps {
  socials: SocialLink[];
  onSocialClick?: (social: SocialLink) => void;
  compact?: boolean;
}

export function SocialIcons({ socials, onSocialClick, compact = false }: SocialIconsProps) {
  const visibleSocials = [...socials]
    .filter((s) => {
      if (!s.enabled || !s.url.trim()) return false;
      const safe = sanitizeExternalUrl(s.url);
      return isValidHttpUrl(safe) || safe.startsWith('mailto:') || safe.startsWith('tel:');
    })
    .sort((a, b) => a.order - b.order);

  if (visibleSocials.length === 0) return null;

  return (
    <nav
      aria-label="M Studios Social and Direct Contact Links"
      className="flex flex-wrap items-center justify-center gap-3"
    >
      {visibleSocials.map((social) => {
        const href = sanitizeExternalUrl(social.url);
        const isMailOrTel = href.startsWith('mailto:') || href.startsWith('tel:');
        return (
          <a
            key={social.id}
            href={href}
            target={isMailOrTel ? undefined : '_blank'}
            rel={isMailOrTel ? undefined : 'noopener noreferrer'}
            aria-label={social.label}
            title={social.label}
            onClick={() => onSocialClick?.(social)}
            className={`ms-glass-button flex items-center justify-center rounded-full text-[var(--theme-text)] focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] ${
              compact ? 'w-10 h-10' : 'w-12 h-12'
            }`}
          >
            {resolveSocialIcon(social.platform, compact ? 'w-4 h-4' : 'w-5 h-5')}
          </a>
        );
      })}
    </nav>
  );
}
