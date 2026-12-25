import React, { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { PortalState } from '../types/portal';
import { GlassCard } from '../components/GlassCard';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

interface ProfileSettingsProps {
  draft: PortalState;
  onChange: (next: PortalState) => void;
}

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
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Profile &amp; Brand Identity
          </h2>
          <p className="text-xs text-[#78664F]">
            Manage the M Studios logo, profile image, banner, tagline, introduction, and studio location
          </p>
        </div>

        {uploadError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {uploadError}
          </div>
        )}

        {/* Live Identity Preview Row */}
        <div className="p-4 rounded-2xl bg-[#F2E9DC]/65 border border-[#C8B69D]/45 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full p-1 bg-[#FFFFFF] border border-[#C8B69D]/60 shadow-sm shrink-0 overflow-hidden">
            {draft.profileImageUrl || draft.logoUrl ? (
              <img
                src={draft.profileImageUrl || draft.logoUrl}
                alt="M Studios profile preview"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <MStudiosMonogram className="w-full h-full rounded-full" />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-brand-serif text-xl font-semibold text-[#514536] truncate">
              {draft.brandTitle || 'M Studios'}
            </div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#78664F] truncate">
              {draft.tagline || 'CAPTURING MOMENTS. CREATING MEMORIES.'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Business / Display Name
            </label>
            <input
              type="text"
              maxLength={100}
              value={draft.brandTitle}
              onChange={(e) => onChange({ ...draft, brandTitle: e.target.value })}
              placeholder="M Studios"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536] focus:outline-none focus:ring-2 focus:ring-[#78664F]/35"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Application Heading
            </label>
            <input
              type="text"
              maxLength={100}
              value={draft.businessName}
              onChange={(e) => onChange({ ...draft, businessName: e.target.value })}
              placeholder="M STUDIOS PORTAL"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536] focus:outline-none focus:ring-2 focus:ring-[#78664F]/35"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.tagline}
              onChange={(e) => onChange({ ...draft, tagline: e.target.value })}
              placeholder="CAPTURING MOMENTS. CREATING MEMORIES."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536] focus:outline-none focus:ring-2 focus:ring-[#78664F]/35"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Business Description
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={draft.bio}
              onChange={(e) => onChange({ ...draft, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536] resize-none focus:outline-none focus:ring-2 focus:ring-[#78664F]/35"
            />
          </div>

          {/* Official Logo Upload */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Official Logo URL or Upload
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120000}
                value={draft.logoUrl}
                onChange={(e) => onChange({ ...draft, logoUrl: e.target.value })}
                placeholder="Leave blank to use the bundled official M Studios logo"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs sm:text-sm text-[#514536]"
              />
              <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'logoUrl' ? 'Uploading...' : 'Upload Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('logoUrl', e)}
                />
              </label>
              {draft.logoUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...draft, logoUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-[#C8B69D]/50 text-xs text-[#78664F] hover:text-red-700 hover:bg-red-50 transition-colors"
                  aria-label="Clear custom logo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Profile Avatar Override */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Profile Image (Circular Avatar)
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120000}
                value={draft.profileImageUrl}
                onChange={(e) => onChange({ ...draft, profileImageUrl: e.target.value })}
                placeholder="Optional portrait or logo override for the circular header avatar"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs sm:text-sm text-[#514536]"
              />
              <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'profileImageUrl' ? 'Uploading...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('profileImageUrl', e)}
                />
              </label>
              {draft.profileImageUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...draft, profileImageUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-[#C8B69D]/50 text-xs text-[#78664F] hover:text-red-700 hover:bg-red-50 transition-colors"
                  aria-label="Clear profile image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Profile Banner */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Profile Banner Photograph
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120000}
                value={draft.bannerUrl}
                onChange={(e) => onChange({ ...draft, bannerUrl: e.target.value })}
                placeholder="Optional cover banner displayed above the studio profile"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs sm:text-sm text-[#514536]"
              />
              <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'bannerUrl' ? 'Uploading...' : 'Upload Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('bannerUrl', e)}
                />
              </label>
              {draft.bannerUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...draft, bannerUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-[#C8B69D]/50 text-xs text-[#78664F] hover:text-red-700 hover:bg-red-50 transition-colors"
                  aria-label="Clear banner image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {draft.bannerUrl && (
              <div className="mt-2.5 h-28 rounded-xl overflow-hidden border border-[#C8B69D]/40 bg-[#E7DAC7]">
                <img
                  src={draft.bannerUrl}
                  alt="Profile banner preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Studio Location Text
            </label>
            <input
              type="text"
              maxLength={240}
              value={draft.locationText}
              onChange={(e) => onChange({ ...draft, locationText: e.target.value })}
              placeholder="City, street address, or studio suite"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Map Directions URL
            </label>
            <input
              type="text"
              maxLength={1000}
              value={draft.locationMapUrl}
              onChange={(e) => onChange({ ...draft, locationMapUrl: e.target.value })}
              placeholder="https://maps.google.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Studio Hours
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.studioHours}
              onChange={(e) => onChange({ ...draft, studioHours: e.target.value })}
              placeholder="By Appointment"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
