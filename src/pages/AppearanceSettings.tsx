import React, { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import {
  AppearanceSettings as AppearanceConfig,
  ButtonStyleType,
} from '../types/portal';
import { applyThemeToDocument, DEFAULT_THEME_ID, getThemeById, ThemeId } from '../utils/themes';
import { GlassCard } from '../components/GlassCard';
import { ThemePicker } from '../components/ThemePicker';

interface AppearanceSettingsProps {
  appearance: AppearanceConfig;
  onChange: (next: AppearanceConfig) => void;
}

export function AppearanceSettings({
  appearance,
  onChange,
}: AppearanceSettingsProps) {
  const [uploadingBg, setUploadingBg] = useState(false);
  const [uploadErr, setUploadErr] = useState('');

  const update = (patch: Partial<AppearanceConfig>) => {
    onChange({ ...appearance, ...patch });
  };

  const handleThemeSelect = (themeId: ThemeId | '') => {
    const chosenId = (themeId || DEFAULT_THEME_ID) as ThemeId;
    const theme = getThemeById(chosenId);
    applyThemeToDocument(chosenId);
    update({
      themeId: chosenId,
      backgroundColor: theme.vars.bg,
      accentColor: theme.vars.accent,
    });
  };

  const handleRestoreDefaultTheme = () => {
    handleThemeSelect(DEFAULT_THEME_ID);
  };

  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBg(true);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      update({ backgroundImageUrl: url });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Background upload failed.');
    } finally {
      setUploadingBg(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard opacity={88} blur={18} radius={24} className="p-5 sm:p-6 space-y-6">
        <ThemePicker
          selectedThemeId={appearance.themeId || DEFAULT_THEME_ID}
          onSelect={handleThemeSelect}
          onRestoreDefault={handleRestoreDefaultTheme}
          title="Global Color Theme"
          description="Preview and apply one of 8 luxury, high-contrast color palettes across the entire portal. Remember to Save Draft or Publish Changes to make it permanent."
        />
      </GlassCard>

      <GlassCard opacity={88} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)]">
            Glassmorphism &amp; Layout Style
          </h2>
          <p className="text-[14px] text-[var(--theme-text-muted)]">
            Fine-tune glass transparency, blur intensity, typography, spacing, and visible homepage sections.
          </p>
        </div>

        {uploadErr && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[14px] text-red-900">
            {uploadErr}
          </div>
        )}

        <div>
          <label className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1.5">
            Optional Background Photograph
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              maxLength={120000}
              value={appearance.backgroundImageUrl || ''}
              onChange={(e) => update({ backgroundImageUrl: e.target.value })}
              placeholder="Softly tinted ambient image behind the glass cards"
              className="flex-1 min-w-[200px] px-3.5 py-2.5 min-h-[46px] rounded-xl border text-[15px]"
            />
            <label className="ms-glass-button px-4 min-h-[46px] rounded-xl text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>{uploadingBg ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBgUpload}
              />
            </label>
            {appearance.backgroundImageUrl && (
              <button
                type="button"
                onClick={() => update({ backgroundImageUrl: '' })}
                className="px-3 min-h-[46px] rounded-xl border border-[var(--theme-border-strong)] text-[var(--theme-text-muted)] hover:text-red-700 hover:bg-red-50 transition-colors"
                aria-label="Remove background image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--theme-bg)] border border-[var(--theme-border)]">
            <div className="flex items-center justify-between text-[14px] text-[var(--theme-text)] font-medium mb-2">
              <span>Glass Opacity</span>
              <span className="tabular-nums">{appearance.cardOpacity}%</span>
            </div>
            <input
              type="range"
              min={45}
              max={95}
              value={appearance.cardOpacity}
              onChange={(e) => update({ cardOpacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="p-4 rounded-2xl bg-[var(--theme-bg)] border border-[var(--theme-border)]">
            <div className="flex items-center justify-between text-[14px] text-[var(--theme-text)] font-medium mb-2">
              <span>Backdrop Blur</span>
              <span className="tabular-nums">{appearance.blurIntensity}px</span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              value={appearance.blurIntensity}
              onChange={(e) => update({ blurIntensity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="p-4 rounded-2xl bg-[var(--theme-bg)] border border-[var(--theme-border)]">
            <div className="flex items-center justify-between text-[14px] text-[var(--theme-text)] font-medium mb-2">
              <span>Border Radius</span>
              <span className="tabular-nums">{appearance.borderRadius}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={30}
              value={appearance.borderRadius}
              onChange={(e) => update({ borderRadius: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1">
              Default Button Style
            </label>
            <select
              value={appearance.defaultButtonStyle}
              onChange={(e) =>
                update({ defaultButtonStyle: e.target.value as ButtonStyleType })
              }
              className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border text-[15px]"
            >
              <option value="standard-glass">Standard Glass</option>
              <option value="premium-glass">Premium Glass</option>
              <option value="minimal-outline">Minimal Outline</option>
              <option value="image-thumbnail">Image Thumbnail Button</option>
              <option value="featured-promo">Featured Promotional Button</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1">
              Heading Typography
            </label>
            <select
              value={appearance.typography}
              onChange={(e) =>
                update({
                  typography: e.target.value as 'editorial-serif' | 'modern-clean',
                })
              }
              className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border text-[15px]"
            >
              <option value="editorial-serif">Editorial Serif (Cormorant)</option>
              <option value="modern-clean">Modern Sans (Plus Jakarta)</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[var(--theme-text)] mb-1">
              Vertical Spacing
            </label>
            <select
              value={appearance.spacing || 'comfortable'}
              onChange={(e) =>
                update({
                  spacing: e.target.value as 'compact' | 'comfortable' | 'airy',
                })
              }
              className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border text-[15px]"
            >
              <option value="compact">Compact</option>
              <option value="comfortable">Comfortable</option>
              <option value="airy">Airy</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-[14px] font-semibold text-[var(--theme-text)]">
            Public Sections &amp; Motion
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {(
              [
                ['showBanner', 'Profile Banner'],
                ['showPromotions', 'Promotions'],
                ['showServices', 'Services Section'],
                ['showPortfolio', 'Portfolio Gallery'],
                ['animationsEnabled', 'Smooth Animations'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[var(--theme-bg)] border border-[var(--theme-border)] text-[14px] text-[var(--theme-text)] cursor-pointer min-h-[48px]"
              >
                <input
                  type="checkbox"
                  checked={appearance[key] !== false}
                  onChange={(e) => update({ [key]: e.target.checked })}
                  className="w-4 h-4"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
