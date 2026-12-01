import React, { useState } from 'react';
import {
  ArrowRight,
  Film,
  Play,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadBootloaderMedia, uploadStudioImage } from '../services/uploadService';
import { BootloaderFormat, PortalState } from '../types/portal';
import {
  BOOTLOADER_ASSET,
  BOOTLOADER_CONFIG,
  INITIAL_PORTAL_STATE,
} from '../utils/defaults';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MStudiosBootloader } from '../components/MStudiosBootloader';
import { MStudiosMonogram } from '../components/MStudiosMonogram';

interface WelcomeBootloaderManagementProps {
  portalState: PortalState;
  onChange: (nextState: PortalState) => void;
}

export function WelcomeBootloaderManagement({
  portalState,
  onChange,
}: WelcomeBootloaderManagementProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const [replayKey, setReplayKey] = useState<number>(0);

  const appearance = portalState.appearance;
  const welcomeEnabled = appearance.showWelcomeScreen !== false;

  const patchAppearance = (patch: Partial<typeof appearance>) => {
    onChange({
      ...portalState,
      appearance: {
        ...appearance,
        ...patch,
      },
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField('bootloader');
    setUploadProgress(0);
    setUploadSuccess('');
    setUploadErr('');
    try {
      const { url, format } = await uploadBootloaderMedia(file, (pct) => {
        setUploadProgress(pct);
      });
      patchAppearance({
        bootloaderEnabled: true,
        bootloaderAsset: url,
        bootloaderFormat: format,
      });
      setUploadSuccess(
        'Bootloader video uploaded! Click "Save Draft" or "Publish Changes" above to save it live.'
      );
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Bootloader upload failed.');
    } finally {
      setUploadingField(null);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleImageUpload = async (
    target: 'bannerUrl' | 'profileImageUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(target);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      if (target === 'bannerUrl') {
        onChange({
          ...portalState,
          bannerUrl: url,
          appearance: { ...appearance, showBanner: true },
        });
      } else {
        onChange({ ...portalState, profileImageUrl: url });
      }
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleRemoveBootloader = () => {
    patchAppearance({
      bootloaderEnabled: false,
      bootloaderAsset: '',
    });
  };

  const handleRestoreDefaultBootloader = () => {
    patchAppearance({
      bootloaderEnabled: true,
      bootloaderAsset: BOOTLOADER_ASSET,
      bootloaderFormat: 'mp4',
      bootloaderDurationMs: BOOTLOADER_CONFIG.durationMs,
    });
  };

  return (
    <div className="space-y-5">
      {replayKey > 0 && (
        <MStudiosBootloader
          key={replayKey}
          ready
          forceReplay
          enabled={Boolean(appearance.bootloaderAsset)}
          assetUrl={appearance.bootloaderAsset}
          format={appearance.bootloaderFormat}
          durationMs={appearance.bootloaderDurationMs}
          onComplete={() => setReplayKey(0)}
        />
      )}

      {uploadErr && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {uploadSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          {uploadSuccess}
        </div>
      )}

      {/* Video Bootloader Card */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Video Bootloader
            </h2>
            <p className="text-xs text-[#52525B]">
              Edit, replace, or remove the opening video animation played before the Welcome Screen
            </p>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-medium text-[#09090B]">
              {appearance.bootloaderEnabled ? 'Enabled' : 'Removed / Off'}
            </span>
            <input
              type="checkbox"
              checked={appearance.bootloaderEnabled}
              onChange={(e) => patchAppearance({ bootloaderEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-zinc-300 peer-checked:bg-[#09090B] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
          </label>
        </div>

        {/* Current Video Preview */}
        {appearance.bootloaderAsset ? (
          <div className="rounded-2xl overflow-hidden bg-[#0B0D0E] border border-black/15 relative">
            {(appearance.bootloaderFormat === 'mp4' ||
              appearance.bootloaderFormat === 'webm') && (
              <video
                src={appearance.bootloaderAsset}
                controls
                playsInline
                className="w-full max-h-56 object-contain bg-black"
              />
            )}
            {appearance.bootloaderFormat === 'gif' && (
              <img
                src={appearance.bootloaderAsset}
                alt="Bootloader animation preview"
                className="w-full max-h-56 object-contain bg-black"
              />
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/60 p-5 text-center space-y-2">
            <Film className="w-5 h-5 mx-auto text-[#52525B]" />
            <p className="text-xs text-[#52525B]">
              Bootloader video removed. Visitors will go directly to the Welcome Screen.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Bootloader Video / GIF URL
            </label>
            <input
              type="text"
              maxLength={1000}
              value={appearance.bootloaderAsset}
              onChange={(e) => patchAppearance({ bootloaderAsset: e.target.value })}
              placeholder="/assets/aistudio/... or https://.../intro.mp4"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Media Format
            </label>
            <select
              value={appearance.bootloaderFormat}
              onChange={(e) =>
                patchAppearance({ bootloaderFormat: e.target.value as BootloaderFormat })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
            >
              <option value="mp4">MP4 Video</option>
              <option value="webm">WebM Video</option>
              <option value="gif">Animated GIF</option>
            </select>
          </div>
        </div>

        {uploadingField === 'bootloader' && uploadProgress !== null && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#09090B]">
              <span>Uploading bootloader video...</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
              <div
                className="h-full bg-[#09090B] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>
              {uploadingField === 'bootloader'
                ? `Uploading ${uploadProgress ?? 0}%...`
                : 'Upload Video / GIF'}
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,image/gif"
              disabled={uploadingField === 'bootloader'}
              className="hidden"
              onChange={handleVideoUpload}
            />
          </label>

          {appearance.bootloaderAsset && (
            <GlassButton
              size="sm"
              variant="secondary"
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Preview Fullscreen</span>
            </GlassButton>
          )}

          <GlassButton
            size="sm"
            variant="outline"
            type="button"
            onClick={handleRestoreDefaultBootloader}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Default</span>
          </GlassButton>

          {appearance.bootloaderAsset && (
            <button
              type="button"
              onClick={handleRemoveBootloader}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Video</span>
            </button>
          )}
        </div>
      </GlassCard>

      {/* Welcome Screen Editor */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Welcome Screen
            </h2>
            <p className="text-xs text-[#52525B]">
              Edit the M Studios welcome card, swap or remove photos, or skip the Welcome Screen entirely
            </p>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-medium text-[#09090B]">
              {welcomeEnabled ? 'Show Welcome Screen' : 'Removed (Skip to Wedding)'}
            </span>
            <input
              type="checkbox"
              checked={welcomeEnabled}
              onChange={(e) => patchAppearance({ showWelcomeScreen: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-zinc-300 peer-checked:bg-[#09090B] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Welcome Heading
            </label>
            <input
              type="text"
              maxLength={100}
              value={portalState.businessName}
              onChange={(e) =>
                onChange({ ...portalState, businessName: e.target.value })
              }
              placeholder="M STUDIOS PORTAL"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#09090B] mb-1">
              Welcome Description
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={portalState.bio}
              onChange={(e) => onChange({ ...portalState, bio: e.target.value })}
              placeholder="From elegant portraits to cinematic storytelling..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B] resize-none"
            />
          </div>

          {/* Studio Interior Banner */}
          <div className="sm:col-span-2 p-4 rounded-2xl bg-white/80 border border-black/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#09090B]">
                  Studio Interior Banner Photo
                </div>
                <div className="text-[11px] text-[#52525B]">
                  Displayed at the top of the Welcome Screen card
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#09090B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={appearance.showBanner}
                  onChange={(e) => patchAppearance({ showBanner: e.target.checked })}
                  className="rounded border-black/20"
                />
                <span>Show Banner</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120000}
                value={portalState.bannerUrl}
                onChange={(e) =>
                  onChange({ ...portalState, bannerUrl: e.target.value })
                }
                placeholder="Banner image URL or upload below"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
              />
              <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'bannerUrl' ? 'Uploading...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('bannerUrl', e)}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  onChange({ ...portalState, bannerUrl: INITIAL_PORTAL_STATE.bannerUrl })
                }
                className="px-3 py-2 rounded-xl border border-black/10 bg-white text-xs text-[#52525B] hover:text-[#09090B]"
              >
                Default
              </button>
              {portalState.bannerUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...portalState,
                      bannerUrl: '',
                      appearance: { ...appearance, showBanner: false },
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-red-200 bg-red-50/70 text-xs text-red-700 hover:bg-red-100"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Studio Logo / Avatar */}
          <div className="sm:col-span-2 p-4 rounded-2xl bg-white/80 border border-black/10 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-black/15 bg-white shrink-0">
                {portalState.profileImageUrl ? (
                  <img
                    src={portalState.profileImageUrl}
                    alt="Studio logo preview"
                    className="w-full h-full object-cover grayscale"
                  />
                ) : (
                  <MStudiosMonogram className="w-full h-full" />
                )}
              </div>
              <div>
                <div className="text-xs font-semibold text-[#09090B]">
                  Welcome Screen Logo
                </div>
                <div className="text-[11px] text-[#52525B]">
                  Leave blank to keep the official M Studios logo
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120000}
                value={portalState.profileImageUrl}
                onChange={(e) =>
                  onChange({ ...portalState, profileImageUrl: e.target.value })
                }
                placeholder="Custom logo URL or upload"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
              />
              <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingField === 'profileImageUrl' ? 'Uploading...' : 'Upload Logo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('profileImageUrl', e)}
                />
              </label>
              {portalState.profileImageUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...portalState, profileImageUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-black/10 bg-white text-xs text-[#52525B] hover:text-[#09090B]"
                >
                  Use M Studios Logo
                </button>
              )}
            </div>
          </div>

          {/* Welcome Card Glass & Typography */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Glass Opacity</span>
              <span className="text-[#52525B] tabular-nums">{appearance.cardOpacity}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={95}
              value={appearance.cardOpacity}
              onChange={(e) => patchAppearance({ cardOpacity: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#09090B]">Corner Roundness</span>
              <span className="text-[#52525B] tabular-nums">{appearance.borderRadius}px</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              value={appearance.borderRadius}
              onChange={(e) => patchAppearance({ borderRadius: Number(e.target.value) })}
              className="w-full accent-[#09090B]"
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

export function WelcomeScreenPreview({
  portalState,
  onReplayBootloader,
}: {
  portalState: PortalState;
  onReplayBootloader?: () => void;
}) {
  const showBanner =
    portalState.appearance.showBanner && Boolean(portalState.bannerUrl);
  const avatar = portalState.profileImageUrl || portalState.logoUrl;

  if (portalState.appearance.showWelcomeScreen === false) {
    return (
      <GlassCard opacity={88} blur={18} radius={26} className="p-6 text-center space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
          Welcome Screen Disabled
        </div>
        <p className="text-xs text-[#52525B] leading-relaxed">
          Visitors open the Wedding Portal directly with the opening video bootloader playing first.
        </p>
        {portalState.appearance.bootloaderEnabled && onReplayBootloader && (
          <button
            type="button"
            onClick={onReplayBootloader}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#09090B] text-white text-xs font-medium hover:bg-black/85"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Play Video Bootloader</span>
          </button>
        )}
      </GlassCard>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="w-full mb-3 px-1 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider uppercase text-[#52525B]">
          Welcome Screen Preview
        </span>
        {portalState.appearance.bootloaderEnabled && onReplayBootloader && (
          <button
            type="button"
            onClick={onReplayBootloader}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#09090B] hover:underline"
          >
            <Play className="w-3 h-3" />
            <span>Play Intro Video</span>
          </button>
        )}
      </div>

      <div
        className="w-[330px] border-[8px] border-[#09090B] rounded-[44px] shadow-[0_26px_60px_-18px_rgba(9,9,11,0.35)] p-4 flex items-center justify-center min-h-[540px]"
        style={{ backgroundColor: portalState.appearance.backgroundColor || '#F4F4F6' }}
      >
        <GlassCard
          opacity={portalState.appearance.cardOpacity}
          blur={portalState.appearance.blurIntensity}
          radius={portalState.appearance.borderRadius}
          className="w-full p-4 text-center"
        >
          {showBanner && (
            <div className="w-full h-32 rounded-xl overflow-hidden border border-black/10">
              <img
                src={portalState.bannerUrl}
                alt="Banner preview"
                className="w-full h-full object-cover grayscale"
              />
            </div>
          )}
          <div className={`flex flex-col items-center ${showBanner ? '-mt-9' : 'pt-2'} relative z-10`}>
            <div className="w-16 h-16 rounded-full p-1 bg-white border border-black/15 shadow-md">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Logo"
                  className="w-full h-full rounded-full object-cover grayscale"
                />
              ) : (
                <MStudiosMonogram className="w-full h-full rounded-full" />
              )}
            </div>
            <h3 className="mt-3 font-brand-serif text-xl font-semibold text-[#09090B]">
              {portalState.businessName || 'M STUDIOS PORTAL'}
            </h3>
            {portalState.bio && (
              <p className="mt-2 text-[11px] text-[#52525B] leading-relaxed">
                {portalState.bio}
              </p>
            )}
          </div>
          <div className="mt-4">
            <div className="w-full py-2.5 rounded-full bg-[#09090B] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5">
              <span>ENTER</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
