import React, { useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, MapPin, X } from 'lucide-react';
import { PortalState } from '../types/portal';
import { submitInquiry } from '../services/portalService';
import { isValidHttpUrl, sanitizeExternalUrl } from '../utils/urlSafety';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

interface BookingContactModalProps {
  mode: 'booking' | 'contact' | 'location' | null;
  portal: PortalState;
  initialService?: string;
  onClose: () => void;
}

export function BookingContactModal({
  mode,
  portal,
  initialService = '',
  onClose,
}: BookingContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState(
    initialService || portal.services[0]?.title || 'Portrait Photography'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!mode) return null;

  const safeMapUrl = sanitizeExternalUrl(portal.locationMapUrl || '');
  const hasValidMapUrl = isValidHttpUrl(safeMapUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your name, email address, and message so we can reply.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        name,
        email,
        serviceType: mode === 'booking' ? serviceType : 'General Studio Inquiry',
        preferredDate: mode === 'booking' ? preferredDate : '',
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'We could not send your message right now. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-6"
      style={{ backgroundColor: 'var(--theme-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Contact M Studios"
      onClick={onClose}
    >
      <GlassCard
        opacity={96}
        blur={26}
        radius={28}
        className="w-full sm:max-w-lg p-6 sm:p-7 rounded-b-none sm:rounded-b-[28px] max-h-[92dvh] overflow-y-auto pb-safe"
        style={{ backgroundColor: 'var(--theme-surface-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="font-brand-serif text-[28px] sm:text-[32px] font-semibold leading-tight text-[var(--theme-text)]">
              {mode === 'location'
                ? 'Studio Location'
                : mode === 'booking'
                  ? 'Book a Photoshoot'
                  : 'Contact Us'}
            </h2>
            <p className="text-[15px] text-[var(--theme-text-muted)] mt-1">
              {mode === 'location'
                ? 'Address, map directions, and studio hours'
                : 'Fill in the short form below and we will reply by email.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close window"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--theme-text)] bg-[var(--theme-accent-soft)] hover:opacity-85 shrink-0 transition-opacity"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'location' ? (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[var(--theme-bg)] border border-[var(--theme-border)] space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[var(--theme-gold)] shrink-0 mt-1" />
                <div>
                  <p className="text-[14px] font-semibold text-[var(--theme-text-muted)]">Address</p>
                  <p className="text-[17px] text-[var(--theme-text)] mt-0.5 leading-relaxed">
                    {portal.locationText || 'Studio address can be added in the Admin Dashboard.'}
                  </p>
                </div>
              </div>
              <div className="h-px bg-[var(--theme-border)]" />
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[var(--theme-gold)] shrink-0 mt-1" />
                <div>
                  <p className="text-[14px] font-semibold text-[var(--theme-text-muted)]">Studio Hours</p>
                  <p className="text-[17px] text-[var(--theme-text)] mt-0.5">
                    {portal.studioHours || 'By Appointment'}
                  </p>
                </div>
              </div>
            </div>

            {hasValidMapUrl && (
              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ms-primary-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-[17px] font-semibold min-h-[56px]"
              >
                <span>OPEN IN MAPS</span>
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
          </div>
        ) : submitted ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 mx-auto text-[var(--theme-accent)]" />
            <h3 className="font-brand-serif text-[28px] font-semibold text-[var(--theme-text)]">
              Message Sent
            </h3>
            <p className="text-[17px] text-[var(--theme-text-muted)] max-w-sm mx-auto leading-relaxed">
              Thank you, {name}. M Studios received your message and will reply by email soon.
            </p>
            <div className="pt-2">
              <GlassButton variant="primary" size="lg" onClick={onClose}>
                DONE
              </GlassButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-[15px] text-red-900"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[15px] font-semibold text-[var(--theme-text)] mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Type your full name"
                className="w-full px-4 py-3.5 min-h-[52px] rounded-2xl border text-[17px] placeholder:opacity-60"
              />
            </div>

            <div>
              <label className="block text-[15px] font-semibold text-[var(--theme-text)] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 min-h-[52px] rounded-2xl border text-[17px] placeholder:opacity-60"
              />
            </div>

            {mode === 'booking' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[15px] font-semibold text-[var(--theme-text)] mb-1.5">
                    Service Type
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3.5 min-h-[52px] rounded-2xl border text-[16px]"
                  >
                    {portal.services.filter((s) => s.enabled).map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Custom Photoshoot">Custom Photoshoot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[15px] font-semibold text-[var(--theme-text)] mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-3.5 min-h-[52px] rounded-2xl border text-[16px]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[15px] font-semibold text-[var(--theme-text)] mb-1.5">
                Your Message
              </label>
              <textarea
                required
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help you..."
                className="w-full px-4 py-3.5 rounded-2xl border text-[17px] placeholder:opacity-60 resize-none"
              />
            </div>

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting
                ? 'SENDING...'
                : mode === 'booking'
                  ? 'SEND BOOKING REQUEST'
                  : 'SEND MESSAGE'}
            </GlassButton>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
