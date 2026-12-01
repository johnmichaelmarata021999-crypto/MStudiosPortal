import React from 'react';
import { SocialLink } from '../types/portal';
import { sanitizeExternalUrl } from '../utils/urlSafety';
import { resolveSocialIcon } from './IconResolver';

interface SocialIconsProps {
  socials: SocialLink[];
  onSocialClick?: (social: SocialLink) => void;
  compact?: boolean;
}

export function SocialIcons({ socials, onSocialClick, compact = false }: SocialIconsProps) {
  const visibleSocials = [...socials]
    .filter((s) => s.enabled && s.url.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  if (visibleSocials.length === 0) return null;

  return (
    <nav
      aria-label="M Studios Social & Direct Contact Links"
      className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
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
            className={`ms-glass-button flex items-center justify-center rounded-full text-[#09090B] hover:text-black ${
              compact ? 'w-10 h-10' : 'w-11 h-11'
            }`}
          >
            {resolveSocialIcon(social.platform, compact ? 'w-4 h-4' : 'w-[18px] h-[18px]')}
          </a>
        );
      })}
    </nav>
  );
}
