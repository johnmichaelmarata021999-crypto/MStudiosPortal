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
          className={`relative w-full overflow-hidden border border-black/10 shadow-[0_14px_32px_-14px_rgba(9,9,11,0.22)] ${
            compact ? 'h-32 rounded-2xl' : 'h-44 sm:h-52 rounded-[26px]'
          }`}
        >
          <img
            src={portal.bannerUrl}
            alt={`${portal.businessName} studio banner`}
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="w-full h-full object-cover grayscale contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/15" />
        </div>
      )}

      <div className={`flex flex-col items-center ${showBanner ? (compact ? '-mt-9' : '-mt-12') : 'pt-2'} relative z-10`}>
        <div
          className={`rounded-full p-1 bg-white/95 border border-black/15 shadow-[0_12px_28px_-10px_rgba(9,9,11,0.26)] backdrop-blur-md ${
            compact ? 'w-18 h-18' : 'w-24 h-24 sm:w-26 sm:h-26'
          }`}
        >
          {displayAvatar && !avatarFailed ? (
            <img
              src={displayAvatar}
              alt={`${portal.brandTitle} logo`}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-full h-full rounded-full object-cover grayscale"
            />
          ) : (
            <MStudiosMonogram className="w-full h-full rounded-full" />
          )}
        </div>

        <h1
          className={`mt-4 text-[#09090B] tracking-[0.06em] text-balance ${
            isEditorialSerif ? 'font-brand-serif font-semibold' : 'font-ui-sans font-bold tracking-tight'
          } ${compact ? 'text-2xl' : 'text-[1.9rem] sm:text-[2.25rem] leading-tight'}`}
        >
          {portal.businessName}
        </h1>

        {portal.tagline && (
          <p className="mt-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#52525B] uppercase">
            {portal.tagline}
          </p>
        )}

        {portal.bio && (
          <p
            className={`mt-3 text-[#52525B] leading-relaxed max-w-[36ch] mx-auto ${
              compact ? 'text-xs' : 'text-sm sm:text-[15px]'
            }`}
          >
            {portal.bio}
          </p>
        )}

        {portal.locationText && (
          <button
            type="button"
            onClick={onLocationClick}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#52525B] hover:text-[#09090B] transition-colors min-h-[36px] px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] rounded-lg"
          >
            <MapPin className="w-3.5 h-3.5 text-[#52525B] shrink-0" />
            <span className="truncate max-w-[290px] sm:max-w-[360px]">{portal.locationText}</span>
          </button>
        )}
      </div>
    </header>
  );
}
