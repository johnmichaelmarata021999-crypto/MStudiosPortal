import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { logoutUser, updateUserAccountPassword } from '../services/authService';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface PortalSettingsProps {
  publicUrl: string;
  businessName: string;
}

export function PortalSettings({ publicUrl, businessName }: PortalSettingsProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const isPasswordAccount = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );

  useEffect(() => {
    if (!qrCanvasRef.current) return;
    QRCode.toCanvas(
      qrCanvasRef.current,
      publicUrl,
      {
        width: 200,
        margin: 2,
        color: {
          dark: '#514536',
          light: '#FFFFFF',
        },
      },
      (err) => {
        if (err) console.error('QR generation failed:', err);
      }
    );
  }, [publicUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const handleDownloadQr = () => {
    if (!qrCanvasRef.current) return;
    const dataUrl = qrCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'm-studios-portal-qr.png';
    a.click();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setPwLoading(true);
    try {
      await updateUserAccountPassword(newPassword, currentPassword || undefined);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess('Administrator password updated successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/wrong-password') || msg.includes('auth/invalid-credential')) {
        setPwError('Current password is incorrect.');
      } else if (msg.includes('auth/requires-recent-login')) {
        setPwError('Please sign out and sign back in before changing your password.');
      } else {
        setPwError(msg || 'Unable to update password.');
      }
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Public URL & QR Code */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Public Portal &amp; QR Code
          </h2>
          <p className="text-xs text-[#78664F]">
            Share the official {businessName} address with visitors
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-5 items-center">
          <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#C8B69D]/45 shrink-0">
            <canvas ref={qrCanvasRef} className="rounded-lg" />
          </div>
          <div className="flex-1 w-full space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#78664F] mb-1">
                Public Portal URL
              </label>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/55 text-xs sm:text-sm text-[#514536] break-all">
                {publicUrl}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <GlassButton size="sm" variant="secondary" onClick={handleCopy}>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </GlassButton>
              <GlassButton size="sm" variant="secondary" onClick={handleDownloadQr}>
                <Download className="w-3.5 h-3.5" />
                <span>Download QR</span>
              </GlassButton>
              <Link to="/">
                <GlassButton size="sm" variant="primary">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Home Page</span>
                </GlassButton>
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Account Settings */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F2E9DC] border border-[#C8B69D]/55 flex items-center justify-center text-[#514536]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
                Owner Account Settings
              </h2>
              <p className="text-xs text-[#78664F]">
                {user?.email || 'Authenticated Administrator'} · Administrator
              </p>
            </div>
          </div>
          <GlassButton
            size="sm"
            variant="outline"
            onClick={async () => {
              await logoutUser();
              navigate('/');
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Secure Logout</span>
          </GlassButton>
        </div>

        {isPasswordAccount ? (
          <form onSubmit={handlePasswordChange} className="pt-3 border-t border-[#C8B69D]/35 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#514536]">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change Password</span>
            </div>

            {pwError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {pwError}
              </div>
            )}
            {pwSuccess && (
              <div className="p-3 rounded-xl bg-[#F2E9DC] border border-[#C8B69D] text-xs text-[#514536]">
                {pwSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536]"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (8+ chars)"
                className="px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536]"
              />
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536]"
              />
            </div>

            <GlassButton size="sm" variant="primary" type="submit" disabled={pwLoading}>
              {pwLoading ? 'Updating...' : 'Update Password'}
            </GlassButton>
          </form>
        ) : (
          <p className="text-xs text-[#78664F] pt-3 border-t border-[#C8B69D]/35 leading-relaxed">
            You are signed in with Google. Password management and 2-factor protection are handled directly through your Google Account security settings.
          </p>
        )}
      </GlassCard>
    </div>
  );
}
