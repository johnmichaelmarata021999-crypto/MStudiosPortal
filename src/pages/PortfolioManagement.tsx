import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Link2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadPortfolioVideo, uploadStudioImage } from '../services/uploadService';
import { PortfolioItem } from '../types/portal';
import {
  getAlbumPhotos,
  getPortfolioMediaType,
  getPortfolioThumbnailUrl,
  MAX_ALBUM_PHOTOS,
  parseFilmSource,
} from '../utils/portfolioMedia';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface PortfolioManagementProps {
  items: PortfolioItem[];
  onChange: (next: PortfolioItem[]) => void;
}

export function PortfolioManagement({ items, onChange }: PortfolioManagementProps) {
  const [activeTab, setActiveTab] = useState<'photo' | 'film'>('photo');
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [photoUrlDrafts, setPhotoUrlDrafts] = useState<Record<string, string>>({});
  const [uploadErr, setUploadErr] = useState('');

  const sorted = useMemo(() => [...items].sort((a, b) => a.order - b.order), [items]);
  const photoItems = useMemo(
    () => sorted.filter((p) => getPortfolioMediaType(p) === 'photo'),
    [sorted]
  );
  const videoItems = useMemo(
    () => sorted.filter((p) => getPortfolioMediaType(p) === 'film'),
    [sorted]
  );

  const visibleTabItems = activeTab === 'photo' ? photoItems : videoItems;

  const commit = (list: PortfolioItem[]) => {
    onChange(list.map((p, idx) => ({ ...p, order: idx })));
  };

  const addItem = (mediaType: 'photo' | 'film') => {
    setActiveTab(mediaType);
    commit([
      {
        id: `port-${Date.now()}`,
        title: '',
        category: mediaType === 'film' ? 'Wedding Film' : 'Wedding Portraits',
        mediaType,
        imageUrl: '',
        photos: [],
        videoUrl: '',
        aspectRatio: mediaType === 'film' ? 'landscape' : 'square',
        caption: '',
        visible: true,
        order: 0,
      },
      ...sorted,
    ]);
  };

  const moveWithinSection = (id: string, dir: -1 | 1) => {
    const sectionItems = activeTab === 'photo' ? photoItems : videoItems;
    const otherItems = activeTab === 'photo' ? videoItems : photoItems;
    const idx = sectionItems.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sectionItems.length) return;
    const reorderedSection = [...sectionItems];
    const [removed] = reorderedSection.splice(idx, 1);
    reorderedSection.splice(target, 0, removed);
    commit(
      activeTab === 'photo'
        ? [...reorderedSection, ...otherItems]
        : [...otherItems, ...reorderedSection]
    );
  };

  const handleAlbumPhotosUpload = async (
    item: PortfolioItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const existingPhotos = getAlbumPhotos(item);
    const remaining = MAX_ALBUM_PHOTOS - existingPhotos.length;
    if (remaining <= 0) {
      setUploadErr(`This album already has the maximum of ${MAX_ALBUM_PHOTOS} photos.`);
      e.target.value = '';
      return;
    }

    const selected = files.slice(0, remaining);
    if (files.length > remaining) {
      setUploadErr(
        `Added the first ${remaining} photo${remaining === 1 ? '' : 's'} (limit is ${MAX_ALBUM_PHOTOS} per album).`
      );
    } else {
      setUploadErr('');
    }

    setUploadingImageId(item.id);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < selected.length; i++) {
        setUploadProgressText(`${i + 1}/${selected.length}`);
        const url = await uploadStudioImage(selected[i], 'portfolio');
        uploadedUrls.push(url);
      }

      if (uploadedUrls.length > 0) {
        const merged = [...existingPhotos, ...uploadedUrls].slice(0, MAX_ALBUM_PHOTOS);
        commit(
          sorted.map((p) =>
            p.id === item.id
              ? {
                  ...p,
                  photos: merged,
                  imageUrl: p.imageUrl || merged[0] || '',
                }
              : p
          )
        );
      }
    } catch (err) {
      if (uploadedUrls.length > 0) {
        const merged = [...existingPhotos, ...uploadedUrls].slice(0, MAX_ALBUM_PHOTOS);
        commit(
          sorted.map((p) =>
            p.id === item.id
              ? { ...p, photos: merged, imageUrl: p.imageUrl || merged[0] || '' }
              : p
          )
        );
      }
      setUploadErr(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingImageId(null);
      setUploadProgressText('');
      e.target.value = '';
    }
  };

  const handleAddAlbumPhotoUrl = (item: PortfolioItem) => {
    const raw = (photoUrlDrafts[item.id] || '').trim();
    if (!raw) return;
    const existingPhotos = getAlbumPhotos(item);
    if (existingPhotos.length >= MAX_ALBUM_PHOTOS) {
      setUploadErr(`Albums can hold up to ${MAX_ALBUM_PHOTOS} photos.`);
      return;
    }
    const merged = [...existingPhotos, raw].slice(0, MAX_ALBUM_PHOTOS);
    commit(
      sorted.map((p) =>
        p.id === item.id
          ? { ...p, photos: merged, imageUrl: p.imageUrl || merged[0] || '' }
          : p
      )
    );
    setPhotoUrlDrafts((prev) => ({ ...prev, [item.id]: '' }));
    setUploadErr('');
  };

  const handleRemoveAlbumPhoto = (item: PortfolioItem, idxToRemove: number) => {
    const existingPhotos = getAlbumPhotos(item);
    const removedUrl = existingPhotos[idxToRemove];
    const nextPhotos = existingPhotos.filter((_, idx) => idx !== idxToRemove);
    const nextCover =
      item.imageUrl === removedUrl ? nextPhotos[0] || '' : item.imageUrl || nextPhotos[0] || '';
    commit(
      sorted.map((p) =>
        p.id === item.id ? { ...p, photos: nextPhotos, imageUrl: nextCover } : p
      )
    );
  };

  const handleSetAlbumCover = (item: PortfolioItem, photoUrl: string) => {
    commit(
      sorted.map((p) => (p.id === item.id ? { ...p, imageUrl: photoUrl } : p))
    );
  };

  const handleVideoCoverUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImageId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portfolio');
      commit(sorted.map((p) => (p.id === id ? { ...p, imageUrl: url } : p)));
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      setUploadingImageId(null);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideoId(id);
    setVideoProgress(0);
    setUploadErr('');
    try {
      const url = await uploadPortfolioVideo(file, (pct) => setVideoProgress(pct));
      commit(
        sorted.map((p) =>
          p.id === id ? { ...p, mediaType: 'film', videoUrl: url } : p
        )
      );
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideoId(null);
      setVideoProgress(0);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Portfolio
          </h2>
          <p className="text-xs text-[#78664F]">
            Manage Photo Albums (up to 15 photos each) and Video Portfolio separately
          </p>
        </div>

        <GlassButton
          size="sm"
          variant="primary"
          onClick={() => addItem(activeTab)}
          disabled={sorted.length >= 50}
        >
          {activeTab === 'film' ? <Film className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{activeTab === 'film' ? 'Add Video' : 'Add Album'}</span>
        </GlassButton>
      </div>

      {/* Separate Photo Portfolio / Video Portfolio Tabs */}
      <div className="inline-flex rounded-2xl p-1 bg-[#F2E9DC] border border-[#C8B69D]/55">
        <button
          type="button"
          onClick={() => setActiveTab('photo')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
            activeTab === 'photo'
              ? 'bg-[#514536] text-[#FBF8F3] shadow-sm'
              : 'text-[#78664F] hover:text-[#514536]'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Photo Portfolio ({photoItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('film')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
            activeTab === 'film'
              ? 'bg-[#514536] text-[#FBF8F3] shadow-sm'
              : 'text-[#78664F] hover:text-[#514536]'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>Video Portfolio ({videoItems.length})</span>
        </button>
      </div>

      {activeTab === 'film' && (
        <div className="p-3.5 rounded-2xl bg-[#F2E9DC]/75 border border-[#C8B69D]/50 text-xs text-[#514536] flex items-start gap-2.5">
          <Link2 className="w-4 h-4 shrink-0 mt-0.5 text-[#78664F]" />
          <p className="leading-relaxed">
            <strong>Save storage space with video links:</strong> Paste a YouTube, Vimeo, Google Drive, Facebook, TikTok, or direct MP4 link. Visitors can watch it right inside your app without leaving.
          </p>
        </div>
      )}

      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {visibleTabItems.length === 0 ? (
        <GlassCard opacity={84} blur={16} radius={22} className="p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl mx-auto bg-[#F2E9DC] border border-[#C8B69D]/55 flex items-center justify-center text-[#78664F]">
            {activeTab === 'film' ? <Film className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
          </div>
          <p className="text-sm font-medium text-[#514536]">
            {activeTab === 'film'
              ? 'No videos in your Video Portfolio yet'
              : 'No photo albums in your Photo Portfolio yet'}
          </p>
          <p className="text-xs text-[#78664F]">
            {activeTab === 'film'
              ? 'Click "Add Video" and paste a YouTube, Vimeo, Google Drive, or video link to play it in your app.'
              : 'Click "Add Album" to upload up to 15 photos per album.'}
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleTabItems.map((item, sectionIdx) => {
            const isFilm = activeTab === 'film';
            const thumbUrl = getPortfolioThumbnailUrl(item);
            const parsedFilm = isFilm ? parseFilmSource(item.videoUrl) : null;
            const albumPhotos = isFilm ? [] : getAlbumPhotos(item);
            const atLimit = albumPhotos.length >= MAX_ALBUM_PHOTOS;

            return (
              <GlassCard key={item.id} opacity={86} blur={16} radius={22} className="p-4 space-y-3">
                {/* Preview Frame */}
                <div
                  className={`${
                    isFilm ? 'aspect-video' : 'aspect-[4/3]'
                  } rounded-xl overflow-hidden bg-[#F2E9DC] border border-[#C8B69D]/45 flex items-center justify-center relative`}
                >
                  {isFilm ? (
                    parsedFilm?.kind === 'video' ? (
                      <video
                        src={parsedFilm.src}
                        poster={thumbUrl || undefined}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className={`w-full h-full object-cover bg-black ${item.visible === false ? 'opacity-45 grayscale' : ''}`}
                      />
                    ) : thumbUrl ? (
                      <>
                        <img
                          src={thumbUrl}
                          alt={item.title || 'Video thumbnail'}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${item.visible === false ? 'opacity-45 grayscale' : ''}`}
                        />
                        {parsedFilm && (
                          <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-black/75 text-white text-[10px] font-semibold">
                            {parsedFilm.platform} · Plays in app
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="text-center px-4 space-y-1 text-[#78664F]">
                        <Film className="w-6 h-6 mx-auto opacity-70" />
                        <p className="text-xs font-medium">
                          {parsedFilm
                            ? `${parsedFilm.platform} linked · Plays in app`
                            : 'Paste a video link below'}
                        </p>
                      </div>
                    )
                  ) : thumbUrl ? (
                    <>
                      <img
                        src={thumbUrl}
                        alt={item.title || 'Album cover'}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${item.visible === false ? 'opacity-45 grayscale' : ''}`}
                      />
                      <span className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-semibold tabular-nums">
                        {albumPhotos.length} / {MAX_ALBUM_PHOTOS} photos
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-[#78664F]">
                      Upload up to {MAX_ALBUM_PHOTOS} album photos below
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    maxLength={100}
                    value={item.title}
                    onChange={(e) =>
                      commit(
                        sorted.map((p) => (p.id === item.id ? { ...p, title: e.target.value } : p))
                      )
                    }
                    placeholder={
                      isFilm
                        ? 'Video Title (e.g. Same-Day Edit)'
                        : 'Album Title (e.g. Orland & Luzviminda)'
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                  />

                  {isFilm ? (
                    <>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-medium text-[#514536]">
                            Video Link (recommended to save space)
                          </label>
                          {parsedFilm && (
                            <span className="text-[10px] font-semibold text-emerald-700">
                              {parsedFilm.platform} detected
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={1000}
                            value={item.videoUrl || ''}
                            onChange={(e) =>
                              commit(
                                sorted.map((p) =>
                                  p.id === item.id ? { ...p, videoUrl: e.target.value } : p
                                )
                              )
                            }
                            placeholder="https://youtube.com/..., vimeo.com/..., drive.google.com/..."
                            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                          />
                          <label
                            title="Or upload an MP4/WebM file"
                            className="ms-glass-button px-2.5 py-2 rounded-xl text-[11px] font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1 shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingVideoId === item.id ? `${videoProgress || 0}%` : 'File'}
                            </span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,.mp4,.webm"
                              className="hidden"
                              onChange={(e) => void handleVideoUpload(item.id, e)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={120000}
                          value={item.imageUrl}
                          onChange={(e) =>
                            commit(
                              sorted.map((p) =>
                                p.id === item.id ? { ...p, imageUrl: e.target.value } : p
                              )
                            )
                          }
                          placeholder="Cover Thumbnail URL (optional — auto for YouTube)"
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                        />
                        <label className="ms-glass-button px-2.5 py-2 rounded-xl text-[11px] font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingImageId === item.id ? '...' : 'Cover'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => void handleVideoCoverUpload(item.id, e)}
                          />
                        </label>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          maxLength={60}
                          value={item.category}
                          onChange={(e) =>
                            commit(
                              sorted.map((p) =>
                                p.id === item.id ? { ...p, category: e.target.value } : p
                              )
                            )
                          }
                          placeholder="Category"
                          className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                        />
                        <select
                          value={item.aspectRatio}
                          onChange={(e) =>
                            commit(
                              sorted.map((p) =>
                                p.id === item.id
                                  ? {
                                      ...p,
                                      aspectRatio: e.target.value as
                                        | 'portrait'
                                        | 'landscape'
                                        | 'square',
                                    }
                                  : p
                              )
                            )
                          }
                          className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                        >
                          <option value="portrait">Portrait</option>
                          <option value="landscape">Landscape</option>
                          <option value="square">Square</option>
                        </select>
                      </div>

                      {/* Album Photos Manager (up to 15 photos) */}
                      <div className="p-2.5 rounded-xl bg-[#FBF8F3] border border-[#C8B69D]/45 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#514536]">
                            Album Photos ({albumPhotos.length}/{MAX_ALBUM_PHOTOS})
                          </span>
                          <label
                            className={`ms-glass-button px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#514536] inline-flex items-center gap-1 ${
                              atLimit || uploadingImageId === item.id
                                ? 'opacity-50 pointer-events-none'
                                : 'cursor-pointer'
                            }`}
                          >
                            <Upload className="w-3 h-3" />
                            <span>
                              {uploadingImageId === item.id
                                ? `Uploading ${uploadProgressText}`
                                : atLimit
                                  ? 'Limit Reached'
                                  : 'Upload Photos'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              disabled={atLimit || uploadingImageId === item.id}
                              className="hidden"
                              onChange={(e) => void handleAlbumPhotosUpload(item, e)}
                            />
                          </label>
                        </div>

                        {albumPhotos.length > 0 && (
                          <div className="grid grid-cols-5 gap-1.5">
                            {albumPhotos.map((photoUrl, idx) => {
                              const isCover = (item.imageUrl || albumPhotos[0]) === photoUrl;
                              return (
                                <div
                                  key={`${photoUrl}-${idx}`}
                                  className={`relative aspect-square rounded-lg overflow-hidden border ${
                                    isCover ? 'border-[#514536] ring-1 ring-[#514536]' : 'border-[#C8B69D]/50'
                                  }`}
                                >
                                  <img
                                    src={photoUrl}
                                    alt={`Album photo ${idx + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    title={isCover ? 'Album cover' : 'Set as album cover'}
                                    onClick={() => handleSetAlbumCover(item, photoUrl)}
                                    className={`absolute bottom-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] transition-colors ${
                                      isCover
                                        ? 'bg-[#514536] text-[#FBF8F3]'
                                        : 'bg-black/55 text-white/80 hover:bg-black/80'
                                    }`}
                                  >
                                    <Star className={`w-2.5 h-2.5 ${isCover ? 'fill-current' : ''}`} />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Remove photo ${idx + 1}`}
                                    onClick={() => handleRemoveAlbumPhoto(item, idx)}
                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {!atLimit && (
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              maxLength={120000}
                              value={photoUrlDrafts[item.id] || ''}
                              onChange={(e) =>
                                setPhotoUrlDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddAlbumPhotoUrl(item);
                                }
                              }}
                              placeholder="Or paste photo URL..."
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#C8B69D]/55 text-[11px] text-[#514536]"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddAlbumPhotoUrl(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#514536] text-[#FBF8F3] text-[11px] font-medium shrink-0 hover:opacity-90"
                            >
                              Add
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <input
                    type="text"
                    maxLength={240}
                    value={item.caption}
                    onChange={(e) =>
                      commit(
                        sorted.map((p) => (p.id === item.id ? { ...p, caption: e.target.value } : p))
                      )
                    }
                    placeholder="Short caption (optional)"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Move earlier"
                        onClick={() => moveWithinSection(item.id, -1)}
                        disabled={sectionIdx <= 0}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move later"
                        onClick={() => moveWithinSection(item.id, 1)}
                        disabled={sectionIdx === visibleTabItems.length - 1}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          commit(
                            sorted.map((p) =>
                              p.id === item.id ? { ...p, visible: p.visible === false } : p
                            )
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#514536] hover:bg-[#F2E9DC]"
                      >
                        {item.visible === false ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        )}
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={isFilm ? 'Delete video' : 'Delete album'}
                      onClick={() => commit(sorted.filter((p) => p.id !== item.id))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
