import React, { useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, MapPin, X } from 'lucide-react';
import { PortalState } from '../types/portal';
import { submitInquiry } from '../services/portalService';
import { sanitizeExternalUrl } from '../utils/urlSafety';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your name, email address, and message.');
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
        err instanceof Error ? err.message : 'Unable to send inquiry right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="M Studios Concierge"
      onClick={onClose}
    >
      <GlassCard
        opacity={94}
        blur={26}
        radius={28}
        className="w-full sm:max-w-lg p-6 sm:p-7 rounded-b-none sm:rounded-b-[28px] max-h-[90dvh] overflow-y-auto pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-brand-serif text-2xl sm:text-3xl font-semibold text-[#09090B]">
              {mode === 'location'
                ? 'Studio Location & Hours'
                : mode === 'booking'
                  ? 'Book a Photoshoot'
                  : 'Message M Studios'}
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              {mode === 'location'
                ? 'Visit our atelier or open directions'
                : 'Send a quick inquiry directly to M Studios'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#52525B] hover:text-[#09090B] hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'location' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/80 border border-black/10 space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#52525B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#52525B] font-semibold">
                    Address
                  </p>
                  <p className="text-sm text-[#09090B] mt-0.5">
                    {portal.locationText || 'Studio address can be configured in Admin Settings.'}
                  </p>
                </div>
              </div>
              <div className="h-px bg-black/10" />
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#52525B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#52525B] font-semibold">
                    Studio Hours
                  </p>
                  <p className="text-sm text-[#09090B] mt-0.5">
                    {portal.studioHours || 'By Appointment'}
                  </p>
                </div>
              </div>
            </div>

            {portal.locationMapUrl && (
              <a
                href={sanitizeExternalUrl(portal.locationMapUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#09090B] text-white text-sm font-medium min-h-[48px] hover:bg-black transition-colors"
              >
                <span>Open in Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        ) : submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#09090B] mx-auto" />
            <h3 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Inquiry Received
            </h3>
            <p className="text-sm text-[#52525B] max-w-sm mx-auto">
              Thank you, {name}. M Studios has received your request and will reply via email shortly.
            </p>
            <div className="pt-2">
              <GlassButton variant="primary" onClick={onClose}>
                Back to Portal
              </GlassButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-black/15 text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#09090B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-black/15 text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#09090B]"
              />
            </div>

            {mode === 'booking' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                    Photography Session
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-black/15 text-sm text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                  >
                    {portal.services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Custom Photoshoot">Custom Photoshoot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-black/15 text-sm text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                Details & Vision
              </label>
              <textarea
                required
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event, preferred location, or questions..."
                className="w-full px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-black/15 text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#09090B] resize-none"
              />
            </div>

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? 'Sending Request...' : mode === 'booking' ? 'Request Session Date' : 'Send Message'}
            </GlassButton>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
