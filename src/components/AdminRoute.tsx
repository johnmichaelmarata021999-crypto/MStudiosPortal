import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { logoutUser } from '../services/authService';
import { AdminLogin } from '../pages/AdminLogin';
import { GlassButton } from './GlassButton';
import { GlassCard } from './GlassCard';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady } = useAuth();

  if (!authReady) {
    return (
      <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
        <div className="ms-glass-surface rounded-3xl px-8 py-6 text-sm text-[#78664F]">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
        <GlassCard className="max-w-md w-full p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#514536] mx-auto" />
          <h1 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#78664F] leading-relaxed">
            The signed-in account ({user.email}) is not authorized to manage M Studios Portal.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <GlassButton
              variant="primary"
              onClick={async () => {
                await logoutUser();
              }}
            >
              Sign Out &amp; Switch Account
            </GlassButton>
            <Link to="/">
              <GlassButton variant="outline" className="w-full">
                Return to Home
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  return <>{children}</>;
}
