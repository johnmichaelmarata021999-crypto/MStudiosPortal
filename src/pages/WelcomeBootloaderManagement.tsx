import React, { useState } from 'react';
import { Film, Play, RotateCcw, Trash2, Upload } from 'lucide-react';
import { uploadBootloaderMedia } from '../services/uploadService';
import { BootloaderFormat, PortalState } from '../types/portal';
import {
  BOOTLOADER_ASSET,
  BOOTLOADER_CONFIG,
  FALLBACK_UPLOADED_BOOTLOADER,
  resolveBootloaderAssetUrl,
} from '../utils/defaults';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MStudiosBootloader } from '../components/MStudiosBootloader';

interface WelcomeBootloaderManagementProps {
  portalState: PortalState;
  onChange: (nextState: PortalState) => void;
}

export function WelcomeBootloaderManagement({
  portalState,
  onChange,
}: WelcomeBootloaderManagementProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const [replayKey, setReplayKey] = useState<number>(0);

  const appearance = portalState.appearance;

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
    setUploading(true);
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
        'Bootloader asset uploaded. Click Save Draft or Publish Changes to apply it.'
      );
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Bootloader upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleRemoveBootloader = () => {
    patchAppearance({
      bootloaderEnabled: false,
      bootloaderAsset: '',
    });
  };

  const handleRestoreDefault = () => {
    patchAppearance({
      bootloaderEnabled: true,
      bootloaderAsset: BOOTLOADER_ASSET,
      bootloaderFormat: 'mp4',
      bootloaderDurationMs: BOOTLOADER_CONFIG.durationMs,
    });
  };

  const handleUseStudioVideo = () => {
    patchAppearance({
      bootloaderEnabled: true,
      bootloaderAsset: FALLBACK_UPLOADED_BOOTLOADER,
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
        <div className="p-3.5 rounded-2xl bg-[#F2E9DC] border border-[#C8B69D] text-xs text-[#514536]">
          {uploadSuccess}
        </div>
      )}

      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
              Custom Bootloader
            </h2>
            <p className="text-xs text-[#78664F]">
              Place your custom animation at <code>/public/assets/m-studios-bootloader.mp4</code> or upload one below
            </p>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-medium text-[#514536]">
              {appearance.bootloaderEnabled ? 'Enabled' : 'Disabled'}
            </span>
            <input
              type="checkbox"
              checked={appearance.bootloaderEnabled}
              onChange={(e) => patchAppearance({ bootloaderEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#C8B69D]/60 peer-checked:bg-[#514536] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-[#FFFFFF] after:transition-transform peer-checked:after:translate-x-5" />
          </label>
        </div>

        {/* Media Preview */}
        {appearance.bootloaderAsset ? (
          <div className="rounded-2xl overflow-hidden bg-[#1D1813] border border-[#C8B69D]/40 relative">
            {(appearance.bootloaderFormat === 'mp4' ||
              appearance.bootloaderFormat === 'webm') && (
              <video
                key={resolveBootloaderAssetUrl(appearance.bootloaderAsset)}
                src={resolveBootloaderAssetUrl(appearance.bootloaderAsset)}
                controls
                playsInline
                className="w-full max-h-60 object-contain bg-[#09090B]"
              />
            )}
            {appearance.bootloaderFormat === 'gif' && (
              <img
                src={resolveBootloaderAssetUrl(appearance.bootloaderAsset)}
                alt="Bootloader animation preview"
                className="w-full max-h-60 object-contain bg-[#09090B]"
              />
            )}
            {appearance.bootloaderFormat === 'lottie' && (
              <div className="p-6 text-center text-xs text-[#F2E9DC]/85">
                Lottie JSON asset configured: <code className="break-all">{appearance.bootloaderAsset}</code>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#C8B69D]/70 bg-[#FBF8F3]/60 p-6 text-center space-y-2">
            <Film className="w-5 h-5 mx-auto text-[#78664F]" />
            <p className="text-xs text-[#78664F]">
              No bootloader asset configured. Visitors will go directly to the public portal.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Asset Path or URL
            </label>
            <input
              type="text"
              maxLength={1000}
              value={appearance.bootloaderAsset}
              onChange={(e) => patchAppearance({ bootloaderAsset: e.target.value })}
              placeholder={BOOTLOADER_ASSET}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#514536] mb-1">
              Format
            </label>
            <select
              value={appearance.bootloaderFormat}
              onChange={(e) =>
                patchAppearance({ bootloaderFormat: e.target.value as BootloaderFormat })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536]"
            >
              <option value="mp4">MP4 Video</option>
              <option value="webm">WebM Video</option>
              <option value="gif">Animated GIF</option>
              <option value="lottie">Lottie JSON</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-[#514536] mb-1">
              GIF / Lottie Display Duration (ms)
            </label>
            <input
              type="number"
              min={800}
              max={20000}
              step={200}
              value={appearance.bootloaderDurationMs}
              onChange={(e) =>
                patchAppearance({
                  bootloaderDurationMs: Number(e.target.value) || BOOTLOADER_CONFIG.durationMs,
                })
              }
              className="w-full sm:w-56 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-xs text-[#514536] tabular-nums"
            />
          </div>
        </div>

        {uploading && uploadProgress !== null && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#514536]">
              <span>Uploading bootloader media...</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#C8B69D]/35 overflow-hidden">
              <div
                className="h-full bg-[#514536] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>
              {uploading ? `Uploading ${uploadProgress ?? 0}%...` : 'Upload Video / GIF'}
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,image/gif"
              disabled={uploading}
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
            onClick={handleRestoreDefault}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Use Default Path</span>
          </GlassButton>

          <GlassButton
            size="sm"
            variant="outline"
            type="button"
            onClick={handleUseStudioVideo}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Use Uploaded Video</span>
          </GlassButton>

          {appearance.bootloaderAsset && (
            <button
              type="button"
              onClick={handleRemoveBootloader}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
