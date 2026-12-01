import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { PortalState } from '../types/portal';
import { ProfileHeader } from './ProfileHeader';
import { SocialIcons } from './SocialIcons';
import { LinkButton } from './LinkButton';
import { GlassCard } from './GlassCard';

interface MobilePreviewProps {
  draft: PortalState;
}

export function MobilePreview({ draft }: MobilePreviewProps) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
  const activeLinks = [...draft.links]
    .filter((l) => l.enabled)
    .sort((a, b) => a.order - b.order);

  const visiblePromos = draft.promotions.filter((p) => p.visible);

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

      {/* Preview Frame */}
      <div
        className={`relative border-[8px] border-[#09090B] shadow-[0_26px_60px_-18px_rgba(9,9,11,0.35)] overflow-hidden transition-all duration-300 ${
          device === 'mobile'
            ? 'w-[330px] h-[660px] rounded-[44px]'
            : 'w-full max-w-[540px] h-[620px] rounded-[24px]'
        }`}
        style={{
          backgroundColor: ['#F2E9DC', '#FBF8F3', '#EAE0D0', '#E6DAC8', ''].includes(
            (draft.appearance.backgroundColor || '').toUpperCase()
          )
            ? '#F4F4F6'
            : draft.appearance.backgroundColor,
        }}
      >
        {device === 'mobile' && (
          <div className="sticky top-2 z-20 mx-auto w-24 h-5 rounded-full bg-[#09090B] pointer-events-none" />
        )}

        <div className="h-full overflow-y-auto px-4 pt-4 pb-10 space-y-5">
          <ProfileHeader portal={draft} compact={device === 'mobile'} />

          <SocialIcons socials={draft.socials} compact />

          {draft.appearance.showPromotions && visiblePromos.length > 0 && (
            <GlassCard
              opacity={draft.appearance.cardOpacity}
              blur={draft.appearance.blurIntensity}
              radius={draft.appearance.borderRadius}
              className="p-3.5"
            >
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#52525B] font-semibold">
                Featured Offer
              </div>
              <div className="font-brand-serif text-base font-semibold text-[#09090B] mt-0.5">
                {visiblePromos[0].title}
              </div>
              <p className="text-[11px] text-[#52525B] mt-1 line-clamp-2">
                {visiblePromos[0].subtitle}
              </p>
            </GlassCard>
          )}

          <div className="space-y-2.5">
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

          {draft.appearance.showServices && draft.services.some((s) => s.enabled) && (
            <div className="pt-2">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#52525B] text-center mb-2.5">
                Photography Services
              </div>
              <div className="grid grid-cols-2 gap-2">
                {draft.services
                  .filter((s) => s.enabled)
                  .slice(0, 4)
                  .map((srv) => (
                    <div
                      key={srv.id}
                      className="p-2.5 rounded-xl bg-white/75 border border-black/10 text-left"
                    >
                      <div className="text-[11px] font-semibold text-[#09090B] truncate">
                        {srv.title}
                      </div>
                      <div className="text-[10px] text-[#52525B] mt-0.5">
                        {srv.price}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
