import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { WeddingPhoto, WeddingPortal } from '../types/portal';
import { GlassCard } from '../components/GlassCard';
import { WeddingMonogram } from '../components/WeddingMonogram';

interface WeddingPhotosManagementProps {
  portal: WeddingPortal;
  onChange: (nextPortal: WeddingPortal) => void;
}

export function WeddingPhotosManagement({
  portal,
  onChange,
}: WeddingPhotosManagementProps) {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const photos = [...(portal.photos || [])].sort((a, b) => a.order - b.order);

  const handleUploadSingle = async (
    field: 'monogramImageUrl' | 'backdropImageUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey(field);
    setErrorMsg('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      onChange({ ...portal, [field]: url });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = Math.max(0, 12 - photos.length);
    if (remainingSlots === 0) {
      setErrorMsg('Maximum of 12 highlight photos reached for this portal.');
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setUploadingKey('gallery');
    setErrorMsg('');

    try {
      const uploaded: WeddingPhoto[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadStudioImage(files[i], 'portal');
        uploaded.push({
          id: `wphoto-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          url,
          caption: '',
          visible: true,
          order: photos.length + i,
        });
      }
      onChange({
        ...portal,
        photos: [...photos, ...uploaded].map((p, idx) => ({ ...p, order: idx })),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gallery photo upload failed.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  const handleAddPhotoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    if (photos.length >= 12) {
      setErrorMsg('Maximum of 12 highlight photos reached.');
      return;
    }
    const nextPhoto: WeddingPhoto = {
      id: `wphoto-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      url: trimmed,
      caption: '',
      visible: true,
      order: photos.length,
    };
    onChange({
      ...portal,
      photos: [...photos, nextPhoto].map((p, idx) => ({ ...p, order: idx })),
    });
    setPhotoUrlInput('');
    setErrorMsg('');
  };

  const updatePhoto = (id: string, patch: Partial<WeddingPhoto>) => {
    onChange({
      ...portal,
      photos: photos
        .map((p) => (p.id === id ? { ...p, ...patch } : p))
        .map((p, idx) => ({ ...p, order: idx })),
    });
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({
      ...portal,
      photos: copy.map((p, idx) => ({ ...p, order: idx })),
    });
  };

  const deletePhoto = (id: string) => {
    onChange({
      ...portal,
      photos: photos.filter((p) => p.id !== id).map((p, idx) => ({ ...p, order: idx })),
    });
  };

  return (
    <div className="space-y-5">
      {errorMsg && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {/* Profile Crest & Backdrop Photo */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Profile &amp; Backdrop Photos
          </h2>
          <p className="text-xs text-[#52525B]">
            Upload a couple portrait avatar and a full-bleed blurred background photo
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Couple Avatar / Monogram */}
          <div className="p-4 rounded-2xl bg-white/80 border border-black/10 space-y-3">
            <div className="flex items-center gap-3">
              <WeddingMonogram
                monogramText={portal.monogramText}
                imageUrl={portal.monogramImageUrl}
                className="w-14 h-14 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#09090B]">
                  Couple Avatar / Crest
                </div>
                <div className="text-[11px] text-[#52525B]">
                  Shown at the top of the portal
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="ms-glass-button flex-1 justify-center px-3 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingKey === 'monogramImageUrl' ? 'Uploading...' : 'Upload Avatar'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadSingle('monogramImageUrl', e)}
                />
              </label>
              {portal.monogramImageUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...portal, monogramImageUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-black/10 bg-white text-xs text-[#52525B] hover:text-[#09090B]"
                >
                  Use Crest
                </button>
              )}
            </div>
          </div>

          {/* Atmospheric Backdrop Photo */}
          <div className="p-4 rounded-2xl bg-white/80 border border-black/10 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border border-black/10 bg-[#F5EFE4] shrink-0">
                <img
                  src={
                    portal.backdropImageUrl ||
                    '/src/assets/images/portfolio_wedding_editorial_1796139901557.jpg'
                  }
                  alt="Backdrop preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#09090B]">
                  Backdrop Cover Photo
                </div>
                <div className="text-[11px] text-[#52525B]">
                  Soft-blurred behind glass cards
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="ms-glass-button flex-1 justify-center px-3 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingKey === 'backdropImageUrl' ? 'Uploading...' : 'Upload Backdrop'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadSingle('backdropImageUrl', e)}
                />
              </label>
              {portal.backdropImageUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...portal, backdropImageUrl: '' })}
                  className="px-3 py-2 rounded-xl border border-black/10 bg-white text-xs text-[#52525B] hover:text-[#09090B]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Wedding Gallery Highlight Photos */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Gallery Photos ({photos.length}/12)
            </h2>
            <p className="text-xs text-[#52525B]">
              Upload wedding sneak-peek photos directly to display on the guest portal
            </p>
          </div>

          <label className="px-4 py-2.5 rounded-full bg-[#09090B] text-white text-xs font-medium cursor-pointer inline-flex items-center gap-2 hover:bg-black/85 transition-colors">
            <ImagePlus className="w-4 h-4" />
            <span>{uploadingKey === 'gallery' ? 'Uploading...' : 'Upload Photos'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={photos.length >= 12 || uploadingKey === 'gallery'}
              className="hidden"
              onChange={handleUploadGalleryFiles}
            />
          </label>
        </div>

        <form onSubmit={handleAddPhotoUrl} className="flex gap-2">
          <input
            type="url"
            value={photoUrlInput}
            onChange={(e) => setPhotoUrlInput(e.target.value)}
            placeholder="Or paste an image URL (https://...)"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
          />
          <button
            type="submit"
            disabled={!photoUrlInput.trim() || photos.length >= 12}
            className="ms-glass-button px-4 py-2 rounded-xl text-xs font-medium text-[#09090B] disabled:opacity-40"
          >
            Add URL
          </button>
        </form>

        {photos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/55 p-6 text-center space-y-2">
            <Sparkles className="w-5 h-5 mx-auto text-[#52525B]" />
            <p className="text-xs text-[#52525B]">
              No highlight photos uploaded yet. Select one or multiple photos above to showcase a preview gallery on this couple&apos;s page.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="p-3 rounded-2xl bg-white/85 border border-black/10 space-y-2.5"
              >
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-100">
                  <img
                    src={photo.url}
                    alt={photo.caption || `Wedding photo ${idx + 1}`}
                    className={`w-full h-full object-cover ${
                      photo.visible === false ? 'opacity-40 grayscale' : ''
                    }`}
                  />
                </div>

                <input
                  type="text"
                  maxLength={140}
                  value={photo.caption || ''}
                  onChange={(e) => updatePhoto(photo.id, { caption: e.target.value })}
                  placeholder="Optional caption (e.g., First Look)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs text-[#09090B]"
                />

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Move photo up"
                      disabled={idx === 0}
                      onClick={() => movePhoto(idx, -1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move photo down"
                      disabled={idx === photos.length - 1}
                      onClick={() => movePhoto(idx, 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#52525B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={photo.visible !== false}
                        onChange={(e) =>
                          updatePhoto(photo.id, { visible: e.target.checked })
                        }
                        className="rounded border-black/20"
                      />
                      <span>Show</span>
                    </label>
                    <button
                      type="button"
                      aria-label="Delete photo"
                      onClick={() => deletePhoto(photo.id)}
                      className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
