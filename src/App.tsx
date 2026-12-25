import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { subscribePublishedPortal } from './services/portalService';
import { applyThemeToDocument, DEFAULT_THEME_ID, readThemeCache, saveThemeCache } from './utils/themes';
import { AdminRoute } from './components/AdminRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortfolioPage } from './pages/PortfolioPage';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { ServicesPage } from './pages/ServicesPage';

const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

export default function App() {
  const [themeId, setThemeId] = useState<string>(
    () => readThemeCache()?.themeId || DEFAULT_THEME_ID
  );

  useEffect(() => {
    applyThemeToDocument(themeId || DEFAULT_THEME_ID);
  }, [themeId]);

  useEffect(() => {
    const unsub = subscribePublishedPortal(
      (published) => {
        const nextThemeId = published.appearance.themeId || DEFAULT_THEME_ID;
        setThemeId(nextThemeId);
        saveThemeCache({ themeId: nextThemeId });
      },
      () => {
        // Keep cached or default theme on offline/error
      }
    );

    return () => {
      unsub();
    };
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={null}>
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
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
