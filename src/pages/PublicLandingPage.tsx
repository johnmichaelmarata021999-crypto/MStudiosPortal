import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { isFirebaseConfigured } from '../services/firebase';
import { subscribePublishedPortal } from '../services/portalService';
import { PortalState } from '../types/portal';
import { DEFAULT_WEDDING_PORTAL_SLUG, INITIAL_PORTAL_STATE } from '../utils/defaults';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

export function PublicLandingPage() {
  const navigate = useNavigate();
  const [portal, setPortal] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [loaded, setLoaded] = useState(!isFirebaseConfigured);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const viewTrackedRef = useRef(false);

  useEffect(() => {
    const unsub = subscribePublishedPortal(
      (publishedState) => {
        setPortal(publishedState);
        setLoaded(true);
      },
      (err) => {
        console.error('Portal subscription notice:', err.message);
        setLoaded(true);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (
      loaded &&
      portal.appearance.showWelcomeScreen !== false &&
      !viewTrackedRef.current &&
      isFirebaseConfigured
    ) {
      viewTrackedRef.current = true;
      void trackAnalyticsEvent('page_view', portal.slug || 'm-studios', portal.businessName);
    }
  }, [loaded, portal.appearance.showWelcomeScreen, portal.businessName, portal.slug]);

  if (loaded && portal.appearance.showWelcomeScreen === false) {
    return <Navigate to={`/wedding/${DEFAULT_WEDDING_PORTAL_SLUG}`} replace />;
  }

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    void trackAnalyticsEvent('link_click', 'enter-wedding-portal', 'Enter');
    window.setTimeout(() => {
      navigate(`/wedding/${DEFAULT_WEDDING_PORTAL_SLUG}`);
    }, 260);
  };

  const displayAvatar = portal.profileImageUrl || portal.logoUrl;
  const showBanner = portal.appearance.showBanner && Boolean(portal.bannerUrl) && !bannerFailed;
  const isEditorialSerif = portal.appearance.typography !== 'modern-clean';
  const rawBg = (portal.appearance.backgroundColor || '').toUpperCase();
  const isLegacyWarmBg = ['#F2E9DC', '#FBF8F3', '#EAE0D0', '#E6DAC8', ''].includes(rawBg);
  const canvasBg = isLegacyWarmBg ? '#F4F4F6' : portal.appearance.backgroundColor;

  const displayBio =
    !portal.bio ||
    portal.bio ===
      'Every moment tells a story. Let us capture yours. Explore our photography services, discover our portfolio, and book your next photoshoot with M Studios.'
      ? 'From elegant portraits to cinematic storytelling, we transform moments into timeless works of art.'
      : portal.bio;

  return (
    <div
      className={`min-h-dvh flex items-center justify-center px-4 py-6 pb-safe overflow-hidden transition-all duration-300 ease-out ${
        exiting ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundColor: canvasBg,
        backgroundImage:
          'radial-gradient(at 14% 10%, rgba(255,255,255,0.98) 0px, transparent 52%), radial-gradient(at 88% 14%, rgba(9,9,11,0.13) 0px, transparent 46%), radial-gradient(at 48% 92%, rgba(24,24,27,0.09) 0px, transparent 55%)',
      }}
    >
      <main className="w-full max-w-[390px]">
        <GlassCard
          opacity={portal.appearance.cardOpacity}
          blur={portal.appearance.blurIntensity}
          radius={portal.appearance.borderRadius}
          className="p-5 sm:p-6 text-center"
        >
          {showBanner && (
            <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-black/10 shadow-[0_14px_30px_-14px_rgba(9,9,11,0.28)]">
              <img
                src={portal.bannerUrl}
                alt={`${portal.businessName} studio interior`}
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="w-full h-full object-cover grayscale contrast-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/15" />
            </div>
          )}

          <div className={`flex flex-col items-center ${showBanner ? '-mt-11' : 'pt-2'} relative z-10`}>
            <div className="w-22 h-22 rounded-full p-1 bg-white/95 border border-black/15 shadow-[0_14px_30px_-10px_rgba(9,9,11,0.28)] backdrop-blur-md">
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
              className={`mt-4 text-[#09090B] tracking-[0.06em] text-balance text-[1.75rem] leading-tight ${
                isEditorialSerif ? 'font-brand-serif font-semibold' : 'font-ui-sans font-bold tracking-tight'
              }`}
            >
              {portal.businessName || 'M STUDIOS PORTAL'}
            </h1>

            {displayBio && (
              <p className="mt-3 text-[13px] text-[#52525B] leading-relaxed max-w-[34ch] mx-auto">
                {displayBio}
              </p>
            )}
          </div>

          <div className="mt-6">
            <GlassButton
              type="button"
              variant="primary"
              size="lg"
              onClick={handleEnter}
              disabled={exiting}
              className="w-full"
            >
              <span>ENTER</span>
              {exiting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </GlassButton>
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
