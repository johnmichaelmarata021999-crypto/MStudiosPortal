import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { isFirebaseConfigured } from './services/firebase';
import { subscribePublishedPortal } from './services/portalService';
import { PortalState } from './types/portal';
import { INITIAL_PORTAL_STATE } from './utils/defaults';
import { applyThemeToDocument, readBootCache, saveBootCache } from './utils/themes';
import { AdminRoute } from './components/AdminRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MStudiosBootloader } from './components/MStudiosBootloader';
import { StudioLoader } from './components/StudioLoader';
import { AdminDashboard } from './pages/AdminDashboard';
import { PortfolioPage } from './pages/PortfolioPage';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { ServicesPage } from './pages/ServicesPage';

export default function App() {
  const initialCache = useMemo(() => readBootCache(), []);
  const isAdminPath =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  const [portalState, setPortalState] = useState<PortalState>(() => {
    if (!initialCache) {
      return {
        ...INITIAL_PORTAL_STATE,
        appearance: {
          ...INITIAL_PORTAL_STATE.appearance,
          themeId: 'pure-minimalist',
        },
      };
    }
    return {
      ...INITIAL_PORTAL_STATE,
      brandTitle: initialCache.brandTitle || INITIAL_PORTAL_STATE.brandTitle,
      logoUrl: initialCache.logoUrl || INITIAL_PORTAL_STATE.logoUrl,
      appearance: {
        ...INITIAL_PORTAL_STATE.appearance,
        themeId: initialCache.themeId || 'pure-minimalist',
        bootloaderEnabled: Boolean(initialCache.bootloaderEnabled),
        bootloaderAsset:
          initialCache.bootloaderAsset || INITIAL_PORTAL_STATE.appearance.bootloaderAsset,
        bootloaderFormat:
          initialCache.bootloaderFormat || INITIAL_PORTAL_STATE.appearance.bootloaderFormat,
        bootloaderDurationMs:
          initialCache.bootloaderDurationMs || INITIAL_PORTAL_STATE.appearance.bootloaderDurationMs,
      },
    };
  });

  const [portalResolved, setPortalResolved] = useState<boolean>(
    () => Boolean(initialCache) || !isFirebaseConfigured
  );
  const [showLoader, setShowLoader] = useState<boolean>(() => {
    if (isAdminPath) return false;
    if (initialCache?.bootloaderEnabled && initialCache?.bootloaderAsset) return false;
    return true;
  });
  const [bootloaderDone, setBootloaderDone] = useState(false);

  // Apply cached or neutral theme immediately before first paint settle
  useEffect(() => {
    applyThemeToDocument(portalState.appearance.themeId || 'pure-minimalist');
  }, [portalState.appearance.themeId]);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setPortalResolved(true);
    }, 1000);

    const unsub = subscribePublishedPortal(
      (published) => {
        window.clearTimeout(fallbackTimer);
        setPortalState(published);
        setPortalResolved(true);
        saveBootCache({
          themeId: published.appearance.themeId,
          brandTitle: published.brandTitle,
          logoUrl: published.profileImageUrl || published.logoUrl,
          bootloaderEnabled: published.appearance.bootloaderEnabled,
          bootloaderAsset: published.appearance.bootloaderAsset,
          bootloaderFormat: published.appearance.bootloaderFormat,
          bootloaderDurationMs: published.appearance.bootloaderDurationMs,
        });
        if (published.appearance.bootloaderEnabled && published.appearance.bootloaderAsset && !isAdminPath) {
          setShowLoader(false);
        }
      },
      () => {
        window.clearTimeout(fallbackTimer);
        setPortalResolved(true);
      }
    );

    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, [isAdminPath]);

  const shouldShowBootloader =
    portalResolved &&
    !isAdminPath &&
    !bootloaderDone &&
    Boolean(portalState.appearance.bootloaderEnabled) &&
    Boolean(portalState.appearance.bootloaderAsset);

  return (
    <ErrorBoundary>
      <AuthProvider>
        {shouldShowBootloader && (
          <MStudiosBootloader
            ready={portalResolved}
            enabled={portalState.appearance.bootloaderEnabled}
            assetUrl={portalState.appearance.bootloaderAsset}
            format={portalState.appearance.bootloaderFormat}
            durationMs={portalState.appearance.bootloaderDurationMs}
            onComplete={() => setBootloaderDone(true)}
          />
        )}
        {!shouldShowBootloader && showLoader && (
          <StudioLoader
            brandTitle={portalState.brandTitle || 'M Studios'}
            logoUrl={portalState.profileImageUrl || portalState.logoUrl}
            onComplete={() => setShowLoader(false)}
          />
        )}
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PublicLandingPage />} />
            <Route path="/m-studios" element={<Navigate to="/" replace />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
