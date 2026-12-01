import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { PortalState, SocialLink, SocialPlatform } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { resolveSocialIcon } from '../components/IconResolver';

interface ProfileSettingsProps {
  draft: PortalState;
  onChange: (next: PortalState) => void;
}

const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string; placeholder: string }[] = [
  { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/your-handle' },
  { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/your-page' },
  { value: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@your-handle' },
  { value: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@your-channel' },
  { value: 'messenger', label: 'Messenger', placeholder: 'https://m.me/your-page' },
  { value: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/15550192834' },
  { value: 'email', label: 'Email', placeholder: 'mailto:studio@yourdomain.com' },
  { value: 'phone', label: 'Telephone', placeholder: 'tel:+15550192834' },
];

export function ProfileSettings({ draft, onChange }: ProfileSettingsProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');

  const handleImageUpload = async (
    field: 'logoUrl' | 'profileImageUrl' | 'bannerUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setUploadError('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      onChange({ ...draft, [field]: url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  const sortedSocials = [...draft.socials].sort((a, b) => a.order - b.order);

  const commitSocials = (list: SocialLink[]) => {
    onChange({
      ...draft,
      socials: list.map((s, idx) => ({ ...s, order: idx })),
    });
  };

  const handleAddSocial = () => {
    const id = `soc-${Date.now()}`;
    commitSocials([
      ...sortedSocials,
      {
        id,
        platform: 'instagram',
        label: 'Instagram',
        url: 'https://',
        enabled: true,
        order: sortedSocials.length,
      },
    ]);
  };

  const handleUpdateSocial = (id: string, patch: Partial<SocialLink>) => {
    commitSocials(
      sortedSocials.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleMoveSocial = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sortedSocials.length) return;
    const copy = [...sortedSocials];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    commitSocials(copy);
  };

  return (
    <div className="space-y-6">
      <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Business Profile
          </h2>
          <p className="text-xs text-[#52525B]">
            Customize M Studios identity, imagery, and studio location details
          </p>
        </div>

        {uploadError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {uploadError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Portal Heading
            </label>
            <input
              type="text"
              maxLength={100}
              value={draft.businessName}
              onChange={(e) => onChange({ ...draft, businessName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Studio Brand Title
            </label>
            <input
              type="text"
              maxLength={100}
              value={draft.brandTitle}
              onChange={(e) => onChange({ ...draft, brandTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.tagline}
              onChange={(e) => onChange({ ...draft, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Business Bio
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={draft.bio}
              onChange={(e) => onChange({ ...draft, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Profile / Logo Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={1000}
                value={draft.profileImageUrl}
                onChange={(e) => onChange({ ...draft, profileImageUrl: e.target.value })}
                placeholder="Leave blank for official M Studios logo"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
              />
              <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'profileImageUrl' ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('profileImageUrl', e)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Profile Banner Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={1000}
                value={draft.bannerUrl}
                onChange={(e) => onChange({ ...draft, bannerUrl: e.target.value })}
                placeholder="Banner image URL"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
              />
              <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'bannerUrl' ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('bannerUrl', e)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Studio Location Text
            </label>
            <input
              type="text"
              maxLength={240}
              value={draft.locationText}
              onChange={(e) => onChange({ ...draft, locationText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Google Maps Directions URL
            </label>
            <input
              type="text"
              maxLength={1000}
              value={draft.locationMapUrl}
              onChange={(e) => onChange({ ...draft, locationMapUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Studio Hours
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.studioHours}
              onChange={(e) => onChange({ ...draft, studioHours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>
        </div>
      </GlassCard>

      {/* Social Media Management */}
      <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Social Media & Direct Contact
            </h2>
            <p className="text-xs text-[#52525B]">
              Configure Facebook, Instagram, TikTok, YouTube, Messenger, WhatsApp, Email & Phone
            </p>
          </div>
          <GlassButton
            size="sm"
            variant="primary"
            onClick={handleAddSocial}
            disabled={sortedSocials.length >= 20}
          >
            <Plus className="w-4 h-4" />
            <span>Add Platform</span>
          </GlassButton>
        </div>

        <div className="space-y-3">
          {sortedSocials.map((soc, idx) => (
            <div
              key={soc.id}
              className="p-3.5 rounded-2xl bg-white/80 border border-black/10 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#F4F4F6] border border-black/10 flex items-center justify-center text-[#09090B] shrink-0">
                  {resolveSocialIcon(soc.platform, 'w-4 h-4')}
                </div>
                <select
                  value={soc.platform}
                  onChange={(e) => {
                    const platform = e.target.value as SocialPlatform;
                    const meta = SOCIAL_PLATFORMS.find((p) => p.value === platform);
                    handleUpdateSocial(soc.id, {
                      platform,
                      label: meta?.label || soc.label,
                    });
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-black/15 text-xs font-medium text-[#09090B]"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                maxLength={1000}
                value={soc.url}
                onChange={(e) => handleUpdateSocial(soc.id, { url: e.target.value })}
                placeholder={
                  SOCIAL_PLATFORMS.find((p) => p.value === soc.platform)?.placeholder ||
                  'https://...'
                }
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
              />

              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Move social up"
                  onClick={() => handleMoveSocial(idx, -1)}
                  disabled={idx === 0}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move social down"
                  onClick={() => handleMoveSocial(idx, 1)}
                  disabled={idx === sortedSocials.length - 1}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <label className="inline-flex items-center cursor-pointer mx-1">
                  <input
                    type="checkbox"
                    checked={soc.enabled}
                    onChange={(e) =>
                      handleUpdateSocial(soc.id, { enabled: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-zinc-300 peer-checked:bg-[#09090B] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                </label>
                <button
                  type="button"
                  aria-label="Remove social"
                  onClick={() =>
                    commitSocials(sortedSocials.filter((item) => item.id !== soc.id))
                  }
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
