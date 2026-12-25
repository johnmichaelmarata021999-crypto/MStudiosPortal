import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Home, MessageCircle } from 'lucide-react';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { subscribePublishedPortal } from '../services/portalService';
import { PortalState } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { readPublishedPortalCache } from '../utils/themes';
import { isValidHttpUrl, sanitizeExternalUrl } from '../utils/urlSafety';
import { BookingContactModal } from '../components/BookingContactModal';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

export function ServicesPage() {
  const [portal, setPortal] = useState<PortalState>(
    () => readPublishedPortalCache() || INITIAL_PORTAL_STATE
  );
  const [modalMode, setModalMode] = useState<'booking' | 'contact' | null>(null);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    const unsub = subscribePublishedPortal((published) => setPortal(published));
    return () => unsub();
  }, []);

  const enabledServices = useMemo(
    () =>
      [...portal.services]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [portal.services]
  );

  return (
    <div className="min-h-dvh ms-theme-canvas pb-safe">
      <header
        className="sticky top-0 z-20 border-b border-[var(--theme-border)] backdrop-blur-xl pt-safe"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--theme-text)] hover:opacity-75 min-h-[48px] whitespace-nowrap shrink-0"
          >
            <Home className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <div className="hidden sm:flex items-center gap-2.5 min-w-0">
            <MStudiosMonogram className="w-8 h-8 shrink-0" />
            <span className="font-brand-serif text-[20px] font-semibold text-[var(--theme-text)] whitespace-nowrap">
              {portal.brandTitle || 'M Studios'}
            </span>
          </div>
          <Link
            to="/portfolio"
            className="text-[15px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] min-h-[48px] inline-flex items-center whitespace-nowrap shrink-0"
          >
            Portfolio
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-[14px] tracking-[0.16em] text-[var(--theme-gold)] uppercase font-semibold">
            M Studios Offerings
          </p>
          <h1 className="font-brand-serif text-[2.4rem] sm:text-[3.25rem] font-semibold text-[var(--theme-text)] leading-tight text-balance">
            Photography Services
          </h1>
          <p className="text-[19px] text-[var(--theme-text-muted)] leading-relaxed">
            Every collection is thoughtfully directed to honor your celebration and family story.
          </p>
        </div>

        {enabledServices.length === 0 ? (
          <GlassCard className="p-10 text-center text-[18px] text-[var(--theme-text-muted)]">
            Services are currently being updated. Please check back soon.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {enabledServices.map((srv) => {
              const safeBooking = sanitizeExternalUrl(srv.bookingUrl);
              const externalBooking = isValidHttpUrl(safeBooking);
              return (
                <GlassCard
                  key={srv.id}
                  opacity={portal.appearance.cardOpacity}
                  blur={portal.appearance.blurIntensity}
                  radius={24}
                  className="overflow-hidden flex flex-col"
                >
                  {srv.thumbnailUrl && (
                    <div className="aspect-[4/3] w-full bg-[var(--theme-bg-alt)] overflow-hidden">
                      <img
                        src={srv.thumbnailUrl}
                        alt={srv.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <div className="text-[14px] text-[var(--theme-text-muted)]">
                        {srv.category}
                        {srv.price ? ` · ${srv.price}` : ''}
                      </div>
                      <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)] mt-1 leading-tight">
                        {srv.title}
                      </h2>
                      <p className="text-[17px] text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                        {srv.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      {externalBooking ? (
                        <a
                          href={safeBooking}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            void trackAnalyticsEvent('service_click', srv.id, srv.title)
                          }
                          className="ms-primary-btn flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[15px] font-semibold min-h-[50px]"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Book</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            void trackAnalyticsEvent('service_click', srv.id, srv.title);
                            setSelectedService(srv.title);
                            setModalMode('booking');
                          }}
                          className="ms-primary-btn flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[15px] font-semibold min-h-[50px]"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Book</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedService(srv.title);
                          setModalMode('contact');
                        }}
                        className="ms-glass-button inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[15px] font-semibold min-h-[50px]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Inquire</span>
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </main>

      <BookingContactModal
        mode={modalMode}
        portal={portal}
        initialService={selectedService}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
}
