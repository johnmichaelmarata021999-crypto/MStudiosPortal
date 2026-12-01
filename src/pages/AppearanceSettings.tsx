import React, { useState } from 'react';
import { Play } from 'lucide-react';
import {
  AppearanceSettings as AppearanceConfig,
  BootloaderFormat,
  ButtonStyleType,
} from '../types/portal';
import { BOOTLOADER_ASSET } from '../utils/defaults';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MStudiosBootloader } from '../components/MStudiosBootloader';

interface AppearanceSettingsProps {
  appearance: AppearanceConfig;
  onChange: (next: AppearanceConfig) => void;
}

const BG_PRESETS = [
  { label: 'Frosted Mist', hex: '#F4F4F6' },
  { label: 'Pure White', hex: '#FFFFFF' },
  { label: 'Silver Glass', hex: '#E4E4E7' },
  { label: 'Obsidian Black', hex: '#09090B' },
];

export function AppearanceSettings({
  appearance,
  onChange,
}: AppearanceSettingsProps) {
  const [testingBootloader, setTestingBootloader] = useState(false);

  const update = (patch: Partial<AppearanceConfig>) => {
    onChange({ ...appearance, ...patch });
  };

  return (
    <div className="space-y-6">
      {testingBootloader && (
        <MStudiosBootloader
          enabled
          forceReplay
          assetUrl={appearance.bootloaderAsset || BOOTLOADER_ASSET}
          format={appearance.bootloaderFormat || 'mp4'}
          durationMs={appearance.bootloaderDurationMs || 3200}
          onComplete={() => setTestingBootloader(false)}
        />
      )}

      <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Glassmorphism & Appearance
          </h2>
          <p className="text-xs text-[#52525B]">
            Customize frosted glass translucency, backdrop blur, radius, and typography
          </p>
        </div>

        {/* Background Presets */}
        <div>
          <label className="block text-xs font-medium text-[#09090B] mb-2">
            Canvas Background Color
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {BG_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => update({ backgroundColor: preset.hex })}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 border transition-all ${
                  appearance.backgroundColor.toLowerCase() === preset.hex.toLowerCase()
                    ? 'border-[#09090B] bg-white text-[#09090B] shadow-sm'
                    : 'border-black/15 bg-white/60 text-[#52525B]'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/20"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.label}</span>
              </button>
            ))}
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B] cursor-pointer">
              <span>Custom</span>
              <input
                type="color"
                value={appearance.backgroundColor}
                onChange={(e) => update({ backgroundColor: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-2xl bg-white/80 border border-black/10">
            <div className="flex items-center justify-between text-xs text-[#09090B] font-medium mb-2">
              <span>Glass Opacity</span>
              <span className="tabular-nums">{appearance.cardOpacity}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={95}
              value={appearance.cardOpacity}
              onChange={(e) => update({ cardOpacity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-black/10">
            <div className="flex items-center justify-between text-xs text-[#09090B] font-medium mb-2">
              <span>Backdrop Blur</span>
              <span className="tabular-nums">{appearance.blurIntensity}px</span>
            </div>
            <input
              type="range"
              min={4}
              max={36}
              value={appearance.blurIntensity}
              onChange={(e) => update({ blurIntensity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-black/10">
            <div className="flex items-center justify-between text-xs text-[#09090B] font-medium mb-2">
              <span>Corner Radius</span>
              <span className="tabular-nums">{appearance.borderRadius}px</span>
            </div>
            <input
              type="range"
              min={10}
              max={30}
              value={appearance.borderRadius}
              onChange={(e) => update({ borderRadius: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Default Button Style
            </label>
            <select
              value={appearance.defaultButtonStyle}
              onChange={(e) =>
                update({ defaultButtonStyle: e.target.value as ButtonStyleType })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            >
              <option value="standard-glass">Standard Glass</option>
              <option value="premium-glass">Premium Glass</option>
              <option value="minimal-outline">Minimal Outline</option>
              <option value="image-thumbnail">Image Thumbnail Button</option>
              <option value="featured-promo">Featured Promotional Button</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Heading Typography
            </label>
            <select
              value={appearance.typography}
              onChange={(e) =>
                update({
                  typography: e.target.value as 'editorial-serif' | 'modern-clean',
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            >
              <option value="editorial-serif">Luxury Editorial Serif (Cormorant)</option>
              <option value="modern-clean">Modern Sans-Serif (Plus Jakarta)</option>
            </select>
          </div>
        </div>

        {/* Section Visibility */}
        <div>
          <label className="block text-xs font-medium text-[#09090B] mb-2">
            Public Landing Page Sections
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                ['showBanner', 'Profile Banner'],
                ['showPromotions', 'Promotions'],
                ['showPortfolio', 'Portfolio Strip'],
                ['showServices', 'Services Grid'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2 p-3 rounded-xl bg-white/80 border border-black/12 text-xs text-[#09090B] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={appearance[key]}
                  onChange={(e) => update({ [key]: e.target.checked })}
                  className="accent-[#09090B]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Custom Bootloader Settings */}
      <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Custom Bootloader Animation
            </h2>
            <p className="text-xs text-[#52525B]">
              Configure your custom animation at <code>/public/assets/m-studios-bootloader.mp4</code>
            </p>
          </div>
          <GlassButton
            size="sm"
            variant="secondary"
            onClick={() => setTestingBootloader(true)}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Test Bootloader</span>
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              BOOTLOADER_ASSET Path
            </label>
            <input
              type="text"
              value={appearance.bootloaderAsset}
              onChange={(e) => update({ bootloaderAsset: e.target.value })}
              placeholder={BOOTLOADER_ASSET}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Asset Format
            </label>
            <select
              value={appearance.bootloaderFormat}
              onChange={(e) =>
                update({ bootloaderFormat: e.target.value as BootloaderFormat })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
            >
              <option value="mp4">MP4 Video</option>
              <option value="webm">WebM Video</option>
              <option value="gif">Animated GIF</option>
              <option value="lottie">Lottie JSON</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              GIF/Lottie Duration (ms)
            </label>
            <input
              type="number"
              min={800}
              max={15000}
              step={200}
              value={appearance.bootloaderDurationMs}
              onChange={(e) =>
                update({ bootloaderDurationMs: Number(e.target.value) || 3200 })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B] tabular-nums"
            />
          </div>

          <div className="sm:col-span-2 flex items-end">
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/80 border border-black/12 text-xs text-[#09090B] cursor-pointer w-full">
              <input
                type="checkbox"
                checked={appearance.bootloaderEnabled}
                onChange={(e) => update({ bootloaderEnabled: e.target.checked })}
                className="accent-[#09090B]"
              />
              <span>Play custom bootloader once on initial visitor arrival</span>
            </label>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
