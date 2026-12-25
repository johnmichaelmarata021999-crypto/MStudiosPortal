import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  MessageSquareQuote,
  Plus,
  Star,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { ClientReview } from '../types/portal';
import { formatMaskedReviewerName } from '../utils/urlSafety';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface ReviewsManagementProps {
  items: ClientReview[];
  onChange: (nextItems: ClientReview[]) => void;
}

export function ReviewsManagement({ items, onChange }: ReviewsManagementProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const ordered = [...items].sort((a, b) => a.order - b.order);

  const updateItem = (id: string, patch: Partial<ClientReview>) => {
    onChange(ordered.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addReview = () => {
    const newItem: ClientReview = {
      id: `rev-${Date.now()}`,
      firstName: '',
      lastName: '',
      avatarUrl: '',
      serviceType: 'Wedding Photography & Film',
      rating: 5,
      quote: '',
      eventDate: '',
      visible: true,
      order: ordered.length,
    };
    onChange([newItem, ...ordered].map((item, idx) => ({ ...item, order: idx })));
  };

  const removeItem = (id: string) => {
    onChange(
      ordered
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, order: idx }))
    );
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= ordered.length) return;
    const copy = [...ordered];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy.map((item, idx) => ({ ...item, order: idx })));
  };

  const handleAvatarUpload = async (
    reviewId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(reviewId);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portfolio');
      updateItem(reviewId, { avatarUrl: url });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Profile photo upload failed.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[var(--theme-text)]">
            Client Reviews
          </h2>
          <p className="text-xs text-[var(--theme-text-muted)]">
            Manually add client testimonials displayed under Portfolio. First names are visible while last names automatically mask as ********.
          </p>
        </div>

        <GlassButton size="sm" variant="primary" onClick={addReview}>
          <Plus className="w-3.5 h-3.5" />
          <span>Add Review</span>
        </GlassButton>
      </div>

      {uploadErr && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {ordered.length === 0 ? (
        <GlassCard opacity={84} blur={16} radius={22} className="p-8 text-center space-y-3">
          <MessageSquareQuote className="w-6 h-6 mx-auto text-[var(--theme-text-muted)]" />
          <p className="text-sm text-[var(--theme-text-muted)]">
            No client reviews added yet. Add your first testimonial to showcase it under Portfolio.
          </p>
          <div className="flex justify-center">
            <GlassButton size="sm" variant="secondary" onClick={addReview}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Client Review</span>
            </GlassButton>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {ordered.map((rev, idx) => {
            const publicDisplayName = formatMaskedReviewerName(rev.firstName, rev.lastName);
            const ratingValue = Math.min(5, Math.max(1, Math.round(rev.rating || 5)));
            const isUploading = uploadingId === rev.id;

            return (
              <GlassCard
                key={rev.id}
                opacity={86}
                blur={16}
                radius={22}
                className="p-4 sm:p-5 space-y-3.5"
              >
                {/* Client Profile Picture Row */}
                <div className="flex flex-wrap items-center gap-3.5">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-[var(--theme-border-strong)] bg-[var(--theme-accent-soft)] flex items-center justify-center">
                      {rev.avatarUrl ? (
                        <img
                          src={rev.avatarUrl}
                          alt={publicDisplayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6 text-[var(--theme-text-muted)]" />
                      )}
                    </div>
                    {rev.avatarUrl && (
                      <button
                        type="button"
                        aria-label="Remove client profile photo"
                        onClick={() => updateItem(rev.id, { avatarUrl: '' })}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex-1 min-w-[200px] space-y-1.5">
                    <label className="block text-[11px] font-medium text-[var(--theme-text-muted)]">
                      Client Profile Picture (optional)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={120000}
                        value={rev.avatarUrl || ''}
                        onChange={(e) => updateItem(rev.id, { avatarUrl: e.target.value })}
                        placeholder="Image URL or upload photo"
                        className="flex-1 px-3 py-2 rounded-xl border text-xs"
                      />
                      <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={isUploading}
                          className="hidden"
                          onChange={(e) => handleAvatarUpload(rev.id, e)}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Name Fields + Public Privacy Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--theme-text-muted)] mb-1">
                      First Name (Visible publicly)
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={rev.firstName}
                      onChange={(e) => updateItem(rev.id, { firstName: e.target.value })}
                      placeholder="e.g. Orland"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--theme-text-muted)] mb-1">
                      Last Name (Masked as ******** publicly)
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={rev.lastName}
                      onChange={(e) => updateItem(rev.id, { lastName: e.target.value })}
                      placeholder="e.g. Marata"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs"
                    />
                  </div>
                </div>

                {/* Live Public Masking Preview + Rating */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[var(--theme-accent-soft)] border border-[var(--theme-border)]">
                  <div className="text-xs text-[var(--theme-text-muted)]">
                    Public display:{' '}
                    <span className="font-semibold text-[var(--theme-text)]">
                      {publicDisplayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => updateItem(rev.id, { rating: star })}
                        className="p-1 rounded-md hover:scale-110 transition-transform"
                      >
                        <Star
                          className="w-4 h-4"
                          style={{
                            color: star <= ratingValue ? 'var(--theme-gold)' : 'var(--theme-border-strong)',
                            fill: star <= ratingValue ? 'var(--theme-gold)' : 'transparent',
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Session Type & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--theme-text-muted)] mb-1">
                      Session / Service (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={rev.serviceType}
                      onChange={(e) => updateItem(rev.id, { serviceType: e.target.value })}
                      placeholder="e.g. Wedding Photography & Film"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--theme-text-muted)] mb-1">
                      Event Date (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={rev.eventDate}
                      onChange={(e) => updateItem(rev.id, { eventDate: e.target.value })}
                      placeholder="e.g. December 2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs"
                    />
                  </div>
                </div>

                {/* Client Quote */}
                <div>
                  <label className="block text-[11px] font-medium text-[var(--theme-text-muted)] mb-1">
                    Client Review Message
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={rev.quote}
                    onChange={(e) => updateItem(rev.id, { quote: e.target.value })}
                    placeholder="Write what the client shared about their photos or film..."
                    className="w-full px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed resize-y"
                  />
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--theme-border)]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move review up"
                      className="p-2 rounded-xl hover:bg-[var(--theme-accent-soft)] disabled:opacity-35 text-[var(--theme-text)]"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === ordered.length - 1}
                      aria-label="Move review down"
                      className="p-2 rounded-xl hover:bg-[var(--theme-accent-soft)] disabled:opacity-35 text-[var(--theme-text)]"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItem(rev.id, { visible: !rev.visible })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        rev.visible
                          ? 'text-[var(--theme-text)] hover:bg-[var(--theme-accent-soft)]'
                          : 'text-[var(--theme-text-muted)] bg-[var(--theme-accent-soft)]'
                      }`}
                    >
                      {rev.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{rev.visible ? 'Visible' : 'Hidden'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(rev.id)}
                    aria-label="Delete review"
                    className="p-2 rounded-xl text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
