import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import {
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
} from '../services/authService';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Incorrect email address or password. Please try again.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'No administrator account found for this email address.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled yet in Firebase Console. Use Sign in with Google or enable Email/Password under Authentication → Sign-in method.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many sign-in attempts. Please wait a moment and try again.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return '';
  }
  return raw || 'Unable to sign in right now. Please try again.';
}

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your administrator email address.');
      return;
    }

    setLoading(true);
    try {
      if (forgotMode) {
        await resetPassword(email);
        setSuccessMsg(
          'If an administrator account matches that email, a password reset link has been sent.'
        );
      } else {
        if (!password) {
          setErrorMsg('Please enter your password.');
          setLoading(false);
          return;
        }
        await signInWithEmail(email, password, rememberMe);
      }
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle(rememberMe);
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMsg(msg);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-dvh ms-theme-canvas flex items-center justify-center px-4 py-10">
      <GlassCard opacity={92} blur={26} radius={28} className="max-w-md w-full p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <MStudiosMonogram className="w-16 h-16 mx-auto" />
          <h1 className="font-brand-serif text-[32px] font-semibold text-[var(--theme-text)] tracking-[0.04em] pt-2">
            M STUDIOS ADMIN
          </h1>
          <p className="text-[15px] text-[var(--theme-text-muted)]">
            Sign in to manage events, galleries, and themes.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-[14px] text-red-900 leading-relaxed">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] text-[14px] text-[var(--theme-text)] leading-relaxed">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--theme-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@mstudios.com"
                className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-2xl border text-[15px]"
              />
            </div>
          </div>

          {!forgotMode && (
            <div>
              <label htmlFor="admin-password" className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[var(--theme-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3 min-h-[48px] rounded-2xl border text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {!forgotMode && (
            <div className="flex items-center justify-between gap-2 text-[14px]">
              <label className="inline-flex items-center gap-2 text-[var(--theme-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(true);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] font-medium underline underline-offset-4"
              >
                Forgot password?
              </button>
            </div>
          )}

          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading || googleLoading}
            className="w-full"
          >
            {loading
              ? forgotMode
                ? 'Sending Link...'
                : 'Signing In...'
              : forgotMode
                ? 'Send Reset Link'
                : 'Sign In'}
          </GlassButton>

          {forgotMode && (
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="w-full text-[14px] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] font-medium py-1"
            >
              Back to Sign In
            </button>
          )}
        </form>

        <div className="relative flex items-center justify-center">
          <div className="h-px bg-[var(--theme-border)] w-full" />
          <span className="px-3 text-[13px] text-[var(--theme-text-muted)] shrink-0">or</span>
          <div className="h-px bg-[var(--theme-border)] w-full" />
        </div>

        <GlassButton
          type="button"
          variant="secondary"
          size="lg"
          disabled={loading || googleLoading}
          onClick={handleGoogleSignIn}
          className="w-full"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{googleLoading ? 'Verifying...' : 'Sign In with Google'}</span>
        </GlassButton>

        <div className="text-center pt-1">
          <Link
            to="/"
            className="text-[14px] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
