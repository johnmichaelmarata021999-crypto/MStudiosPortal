import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { logoutUser, signInWithGoogle } from '../services/authService';
import { GlassButton } from './GlassButton';
import { GlassCard } from './GlassCard';
import { MStudiosMonogram } from './MStudiosMonogram';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady } = useAuth();
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!authReady) {
    return (
      <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
        <div className="ms-glass-surface rounded-3xl px-8 py-6 text-sm text-[#52525B]">
          Verifying administrator workspace...
        </div>
      </div>
    );
  }

  const handleVerifyOwner = async () => {
    setErrorMsg('');
    setVerifying(true);
    try {
      await signInWithGoogle(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg(msg);
      }
    } finally {
      setVerifying(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
        <GlassCard className="max-w-md w-full p-7 sm:p-8 text-center">
          <MStudiosMonogram className="w-16 h-16 mx-auto mb-4" />
          <h1 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Studio Owner Workspace
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] mt-2 mb-6 leading-relaxed">
            Private portal management is restricted to authorized M Studios administrator accounts.
          </p>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <GlassButton
              variant="primary"
              size="lg"
              disabled={verifying}
              onClick={handleVerifyOwner}
              className="w-full"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{verifying ? 'Verifying...' : 'Verify with Google'}</span>
            </GlassButton>
            <Link to="/" className="block">
              <GlassButton variant="outline" className="w-full">
                Return to Welcome Screen
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
        <GlassCard className="max-w-md w-full p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#09090B] mx-auto mb-3" />
          <h1 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#52525B] mt-2 mb-6">
            The current account ({user.email}) does not have studio administrator privileges.
          </p>
          <div className="flex flex-col gap-2.5">
            <GlassButton
              variant="primary"
              onClick={async () => {
                await logoutUser();
                await handleVerifyOwner();
              }}
            >
              Switch Studio Account
            </GlassButton>
            <Link to="/">
              <GlassButton variant="outline" className="w-full">
                Return to Public Portal
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  return <>{children}</>;
}
