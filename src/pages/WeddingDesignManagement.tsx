import React from 'react';
import {
  WeddingButtonStyle,
  WeddingPhotoLayout,
  WeddingPortal,
  WeddingTypographyStyle,
} from '../types/portal';
import { WEDDING_THEME_PRESETS } from '../utils/defaults';
import { GlassCard } from '../components/GlassCard';

interface WeddingDesignManagementProps {
  portal: WeddingPortal;
  onChange: (nextPortal: WeddingPortal) => void;
}

const BUTTON_STYLES: { id: WeddingButtonStyle; label: string; desc: string }[] = [
  { id: 'glass', label: 'Frosted Glass', desc: 'Translucent blur' },
  { id: 'solid', label: 'Soft Fill', desc: 'Clean matte card' },
  { id: 'outline', label: 'Outline', desc: 'Hairline border' },
  { id: 'shadow', label: 'Elevated', desc: 'Floating shadow' },
];

const TYPOGRAPHY_OPTIONS: {
  id: WeddingTypographyStyle;
  label: string;
  previewClass: string;
}[] = [
  { id: 'editorial-serif', label: 'Editorial Serif', previewClass: 'font-brand-serif' },
  { id: 'modern-sans', label: 'Modern Clean', previewClass: 'font-ui-sans' },
  { id: 'classic-italic', label: 'Romantic Italic', previewClass: 'font-brand-serif italic' },
];

export function WeddingDesignManagement({
  portal,
  onChange,
}: WeddingDesignManagementProps) {
  const theme = portal.theme;

  const patchTheme = (patch: Partial<typeof theme>) => {
    onChange({
      ...portal,
      theme: {
        ...theme,
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Theme Presets */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Themes
          </h2>
          <p className="text-xs text-[#52525B]">
            Pick a curated Linktree-style palette or customize every detail below
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {WEDDING_THEME_PRESETS.map((preset) => {
            const active = theme.preset === preset.preset;
            return (
              <button
                key={preset.preset}
                type="button"
                onClick={() =>
                  patchTheme({
                    preset: preset.preset,
                    backgroundColor: preset.backgroundColor,
                    accentColor: preset.accentColor,
                    textColor: preset.textColor,
                    cardOpacity: preset.cardOpacity,
                    blurIntensity: preset.blurIntensity,
                    borderRadius: preset.borderRadius,
                  })
                }
                className={`p-3 rounded-2xl border text-left transition-all space-y-2 ${
                  active
                    ? 'border-[#09090B] bg-white shadow-sm ring-1 ring-[#09090B]'
                    : 'border-black/10 bg-white/65 hover:bg-white'
                }`}
              >
                <div
                  className="h-14 rounded-xl border border-black/10 p-2 flex flex-col justify-between"
                  style={{ backgroundColor: preset.backgroundColor }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: preset.accentColor }}
                    />
                    <span
                      className="w-8 h-1.5 rounded-full opacity-75"
                      style={{ backgroundColor: preset.textColor }}
                    />
                  </div>
                  <div
                    className="h-3 rounded-md border"
                    style={{
                      backgroundColor:
                        preset.preset === 'noir-glass'
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(255,255,255,0.75)',
                      borderColor: `${preset.accentColor}66`,
                    }}
                  />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#09090B]">
                    {preset.label}
                  </div>
                  <div className="text-[10.5px] text-[#52525B] truncate">
                    {preset.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Button Style & Shape */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-brand-serif text-xl font-semibold text-[#09090B]">
            Buttons &amp; Cards
          </h3>
          <p className="text-xs text-[#52525B]">
            Customize link card appearance, corner roundness, and glass blur
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {BUTTON_STYLES.map((opt) => {
            const active = (theme.buttonStyle || 'glass') === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => patchTheme({ buttonStyle: opt.id })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-black/10 bg-white/80 text-[#09090B] hover:bg-white'
                }`}
              >
                <div className="text-xs font-semibold">{opt.label}</div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    active ? 'text-white/75' : 'text-[#52525B]'
                  }`}
                >
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Corner Radius quick pills + slider */}
        <div className="space-y-2 pt-2 border-t border-black/10">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#09090B]">Button Shape / Roundness</span>
            <div className="flex items-center gap-1.5">
              {[
                { label: 'Soft', val: 12 },
                { label: 'Rounded', val: 22 },
                { label: 'Pill', val: 30 },
              ].map((shape) => (
                <button
                  key={shape.label}
                  type="button"
                  onClick={() => patchTheme({ borderRadius: shape.val })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                    Math.abs((theme.borderRadius ?? 24) - shape.val) <= 2
                      ? 'bg-[#09090B] text-white border-[#09090B]'
                      : 'bg-white text-[#52525B] border-black/10'
                  }`}
                >
                  {shape.label}
                </button>
              ))}
            </div>
          </div>
          <input
            type="range"
            min={8}
            max={32}
            value={theme.borderRadius ?? 24}
            onChange={(e) => patchTheme({ borderRadius: Number(e.target.value) })}
            className="w-full accent-[#09090B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Glass Opacity</span>
              <span className="text-[#52525B] tabular-nums">{theme.cardOpacity ?? 76}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={95}
              value={theme.cardOpacity ?? 76}
              onChange={(e) => patchTheme({ cardOpacity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Card Blur Intensity</span>
              <span className="text-[#52525B] tabular-nums">{theme.blurIntensity ?? 24}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={36}
              value={theme.blurIntensity ?? 24}
              onChange={(e) => patchTheme({ blurIntensity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>
        </div>
      </GlassCard>

      {/* Colors, Fonts & Layout */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="font-brand-serif text-xl font-semibold text-[#09090B]">
            Colors, Fonts &amp; Backdrop
          </h3>
          <p className="text-xs text-[#52525B]">
            Fine-tune palette colors, heading typography, and backdrop visibility
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="p-3 rounded-xl bg-white/80 border border-black/10 flex flex-col gap-2 cursor-pointer">
            <span className="text-[11px] font-medium text-[#09090B]">Background</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.backgroundColor || '#F5EFE4'}
                onChange={(e) => patchTheme({ backgroundColor: e.target.value })}
                className="w-7 h-7 rounded-md border border-black/15 cursor-pointer bg-transparent"
              />
              <span className="text-[11px] text-[#52525B] font-mono uppercase truncate">
                {theme.backgroundColor}
              </span>
            </div>
          </label>

          <label className="p-3 rounded-xl bg-white/80 border border-black/10 flex flex-col gap-2 cursor-pointer">
            <span className="text-[11px] font-medium text-[#09090B]">Accent</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.accentColor || '#9E8057'}
                onChange={(e) => patchTheme({ accentColor: e.target.value })}
                className="w-7 h-7 rounded-md border border-black/15 cursor-pointer bg-transparent"
              />
              <span className="text-[11px] text-[#52525B] font-mono uppercase truncate">
                {theme.accentColor}
              </span>
            </div>
          </label>

          <label className="p-3 rounded-xl bg-white/80 border border-black/10 flex flex-col gap-2 cursor-pointer">
            <span className="text-[11px] font-medium text-[#09090B]">Text Ink</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.textColor || '#36291F'}
                onChange={(e) => patchTheme({ textColor: e.target.value })}
                className="w-7 h-7 rounded-md border border-black/15 cursor-pointer bg-transparent"
              />
              <span className="text-[11px] text-[#52525B] font-mono uppercase truncate">
                {theme.textColor || '#36291F'}
              </span>
            </div>
          </label>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#09090B]">Heading Font</span>
          <div className="grid grid-cols-3 gap-2.5">
            {TYPOGRAPHY_OPTIONS.map((font) => {
              const active = (theme.typography || 'editorial-serif') === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => patchTheme({ typography: font.id })}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    active
                      ? 'border-[#09090B] bg-[#09090B] text-white'
                      : 'border-black/10 bg-white/80 text-[#09090B] hover:bg-white'
                  }`}
                >
                  <div className={`text-base ${font.previewClass}`}>Aa</div>
                  <div
                    className={`text-[10.5px] mt-0.5 ${
                      active ? 'text-white/80' : 'text-[#52525B]'
                    }`}
                  >
                    {font.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/10">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Backdrop Photo Visibility</span>
              <span className="text-[#52525B] tabular-nums">{theme.backdropOpacity ?? 18}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              value={theme.backdropOpacity ?? 18}
              onChange={(e) => patchTheme({ backdropOpacity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Backdrop Photo Blur</span>
              <span className="text-[#52525B] tabular-nums">{theme.backdropBlur ?? 28}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              value={theme.backdropBlur ?? 28}
              onChange={(e) => patchTheme({ backdropBlur: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/10">
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#09090B] cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showMonogram !== false}
              onChange={(e) => patchTheme({ showMonogram: e.target.checked })}
              className="rounded border-black/20"
            />
            <span>Show Wedding Crest / Avatar</span>
          </label>

          <div className="inline-flex items-center gap-1.5">
            <span className="text-xs font-medium text-[#09090B] mr-1">Gallery Layout:</span>
            {(['grid', 'carousel'] as WeddingPhotoLayout[]).map((layout) => (
              <button
                key={layout}
                type="button"
                onClick={() => patchTheme({ photoLayout: layout })}
                className={`px-3 py-1 rounded-lg text-xs font-medium border capitalize ${
                  (theme.photoLayout || 'grid') === layout
                    ? 'bg-[#09090B] text-white border-[#09090B]'
                    : 'bg-white text-[#52525B] border-black/10'
                }`}
              >
                {layout}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
