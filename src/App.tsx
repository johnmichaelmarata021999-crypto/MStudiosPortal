import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { isFirebaseConfigured } from './services/firebase';
import { subscribePublishedPortal } from './services/portalService';
import { PortalState } from './types/portal';
import { DEFAULT_WEDDING_PORTAL_SLUG, INITIAL_PORTAL_STATE } from './utils/defaults';
import { AdminRoute } from './components/AdminRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MStudiosBootloader } from './components/MStudiosBootloader';
import { AdminDashboard } from './pages/AdminDashboard';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { WeddingPortalPage } from './pages/WeddingPortalPage';

export default function App() {
  const [portalState, setPortalState] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [portalReady, setPortalReady] = useState(!isFirebaseConfigured);

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => {
      setPortalReady(true);
    }, 700);

    const unsub = subscribePublishedPortal(
      (published) => {
        window.clearTimeout(safetyTimer);
        setPortalState(published);
        setPortalReady(true);
      },
      () => {
        window.clearTimeout(safetyTimer);
        setPortalReady(true);
      }
    );

    return () => {
      window.clearTimeout(safetyTimer);
      unsub();
    };
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <MStudiosBootloader
          ready={true}
          enabled={portalState.appearance.bootloaderEnabled}
          assetUrl={portalState.appearance.bootloaderAsset}
          format={portalState.appearance.bootloaderFormat}
          durationMs={portalState.appearance.bootloaderDurationMs}
        />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PublicLandingPage />} />
            <Route path="/m-studios" element={<PublicLandingPage />} />
            <Route
              path="/wedding"
              element={<Navigate to={`/wedding/${DEFAULT_WEDDING_PORTAL_SLUG}`} replace />}
            />
            <Route path="/wedding/:slug" element={<WeddingPortalPage />} />
            <Route
              path="/portal"
              element={<Navigate to={`/wedding/${DEFAULT_WEDDING_PORTAL_SLUG}`} replace />}
            />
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
