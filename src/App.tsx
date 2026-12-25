import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { subscribePublishedPortal } from './services/portalService';
import { PortalState } from './types/portal';
import { INITIAL_PORTAL_STATE } from './utils/defaults';
import { applyThemeToDocument } from './utils/themes';
import { AdminRoute } from './components/AdminRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudioLoader } from './components/StudioLoader';
import { AdminDashboard } from './pages/AdminDashboard';
import { PortfolioPage } from './pages/PortfolioPage';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { ServicesPage } from './pages/ServicesPage';

export default function App() {
  const [portalState, setPortalState] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    applyThemeToDocument(portalState.appearance.themeId);
  }, [portalState.appearance.themeId]);

  useEffect(() => {
    const unsub = subscribePublishedPortal(
      (published) => {
        setPortalState(published);
      },
      () => {
        // Keep defaults quietly when offline or unconfigured
      }
    );

    return () => unsub();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        {showLoader && (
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
