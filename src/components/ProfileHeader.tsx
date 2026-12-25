import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { PortalState } from '../types/portal';
import { MStudiosMonogram } from './MStudiosMonogram';

interface ProfileHeaderProps {
  portal: PortalState;
  compact?: boolean;
  onLocationClick?: () => void;
}

export function ProfileHeader({
  portal,
  compact = false,
  onLocationClick,
}: ProfileHeaderProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const displayAvatar = portal.profileImageUrl || portal.logoUrl;
  const isEditorialSerif = portal.appearance.typography !== 'modern-clean';
  const showBanner = portal.appearance.showBanner && Boolean(portal.bannerUrl) && !bannerFailed;

  return (
    <header className="w-full text-center">
      {showBanner && (
        <div
          className={`relative w-full overflow-hidden border border-[var(--theme-border)] shadow-[var(--theme-shadow)] bg-[var(--theme-bg-alt)] ${
            compact ? 'h-28 rounded-2xl' : 'h-48 sm:h-56 rounded-[26px]'
          }`}
        >
          <img
            src={portal.bannerUrl}
            alt={`${portal.brandTitle} banner`}
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
        </div>
      )}

      <div
        className={`flex flex-col items-center ${
          showBanner ? (compact ? '-mt-9' : '-mt-12') : 'pt-2'
        } relative z-10`}
      >
        <div
          className={`rounded-full p-1 bg-[var(--theme-surface-strong)] border border-[var(--theme-border-strong)] shadow-[var(--theme-shadow)] ${
            compact ? 'w-16 h-16' : 'w-20 h-20 sm:w-24 sm:h-24'
          }`}
        >
          {displayAvatar && !avatarFailed ? (
            <img
              src={displayAvatar}
              alt={`${portal.brandTitle} logo`}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <MStudiosMonogram className="w-full h-full rounded-full" />
          )}
        </div>

        <h1
          className={`mt-3 text-[var(--theme-text)] tracking-[0.02em] text-balance ${
            isEditorialSerif
              ? 'font-brand-serif font-semibold'
              : 'font-ui-sans font-bold tracking-tight'
          } ${compact ? 'text-[1.55rem] leading-tight' : 'text-[2rem] sm:text-[2.45rem] leading-[1.12]'}`}
        >
          {portal.brandTitle || 'M Studios'}
        </h1>

        {portal.tagline && (
          <p
            className={`mt-1.5 font-medium tracking-[0.12em] text-[var(--theme-text-muted)] uppercase text-balance ${
              compact ? 'text-[10.5px]' : 'text-[11.5px] sm:text-[13px]'
            }`}
          >
            {portal.tagline}
          </p>
        )}

        {portal.bio && (
          <p
            className={`mt-2.5 text-[var(--theme-text-muted)] leading-relaxed max-w-[38ch] mx-auto ${
              compact ? 'text-[12.5px]' : 'text-[15.5px] sm:text-[17px]'
            }`}
          >
            {portal.bio}
          </p>
        )}

        {portal.locationText && !portal.locationText.toLowerCase().includes('add your studio') && (
          <button
            type="button"
            onClick={onLocationClick}
            className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] transition-colors min-h-[40px] px-3 rounded-xl focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)]"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="max-w-[290px] sm:max-w-[360px] leading-snug">{portal.locationText}</span>
          </button>
        )}
      </div>
    </header>
  );
}
