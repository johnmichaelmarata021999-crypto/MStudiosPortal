import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CopyPlus,
  Facebook,
  Globe,
  GripVertical,
  Instagram,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { WeddingLink, WeddingLinkType } from '../types/portal';
import { detectWeddingLinkType, isValidHttpUrl } from '../utils/urlSafety';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import {
  GoogleDriveMark,
  LINK_ICON_OPTIONS,
  resolveLinkIcon,
  TikTokMark,
} from '../components/IconResolver';

interface WeddingLinkManagementProps {
  links: WeddingLink[];
  onChange: (nextLinks: WeddingLink[]) => void;
}

const LINK_TYPE_META: Record<
  WeddingLinkType,
  { label: string; defaultTitle: string; defaultDesc: string; icon: string; placeholder: string }
> = {
  'google-drive': {
    label: 'Google Drive Link',
    defaultTitle: 'Wedding Photo Gallery',
    defaultDesc: 'Open curated Google Drive folder',
    icon: 'GoogleDrive',
    placeholder: 'https://drive.google.com/drive/folders/...',
  },
  website: {
    label: 'Website Link',
    defaultTitle: 'Official Wedding Website',
    defaultDesc: 'Visit external wedding page',
    icon: 'Globe',
    placeholder: 'https://...',
  },
  facebook: {
    label: 'Facebook',
    defaultTitle: 'Facebook Page & Album',
    defaultDesc: 'Follow & view shared wedding posts',
    icon: 'Facebook',
    placeholder: 'https://facebook.com/...',
  },
  instagram: {
    label: 'Instagram',
    defaultTitle: 'Instagram Highlights',
    defaultDesc: 'View wedding reels & behind the scenes',
    icon: 'Instagram',
    placeholder: 'https://instagram.com/...',
  },
  tiktok: {
    label: 'TikTok',
    defaultTitle: 'TikTok Wedding Clips',
    defaultDesc: 'Watch short wedding video edits',
    icon: 'TikTok',
    placeholder: 'https://tiktok.com/@...',
  },
};

export function WeddingLinkManagement({
  links,
  onChange,
}: WeddingLinkManagementProps) {
  const [editingId, setEditingId] = useState<string | null>(links[0]?.id || null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const sorted = [...links].sort((a, b) => a.order - b.order);

  const commitOrder = (list: WeddingLink[]) => {
    onChange(list.map((item, idx) => ({ ...item, order: idx })));
  };

  const handleAddLink = (
    linkType: WeddingLinkType = 'google-drive',
    presetTitle = '',
    presetIcon?: string
  ) => {
    const meta = LINK_TYPE_META[linkType];
    const newId = `wlink-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: WeddingLink = {
      id: newId,
      title: presetTitle || meta.defaultTitle,
      description: meta.defaultDesc,
      url: '',
      linkType,
      icon: presetIcon || meta.icon,
      iconUrl: '',
      featured: false,
      visible: true,
      order: sorted.length,
    };
    commitOrder([...sorted, next]);
    setEditingId(newId);
  };

  const handleDuplicate = (source: WeddingLink) => {
    if (sorted.length >= 40) return;
    const copyId = `wlink-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const clone: WeddingLink = {
      ...source,
      id: copyId,
      title: `${source.title} (Copy)`,
      order: sorted.length,
    };
    commitOrder([...sorted, clone]);
    setEditingId(copyId);
  };

  const handleUpdate = (id: string, patch: Partial<WeddingLink>) => {
    commitOrder(sorted.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleDelete = (id: string) => {
    commitOrder(sorted.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    commitOrder(copy);
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    const copy = [...sorted];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(dropIndex, 0, moved);
    commitOrder(copy);
    setDragIndex(null);
  };

  const handleIconUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      handleUpdate(id, { iconUrl: url });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Thumbnail upload failed.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Linktree-style Top Add Action */}
      <GlassCard opacity={88} blur={18} radius={24} className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Links
            </h2>
            <p className="text-xs text-[#52525B]">
              Add Google Drive galleries, websites, or social profiles · Drag or tap to edit
            </p>
          </div>
          <GlassButton
            variant="primary"
            size="md"
            onClick={() => handleAddLink('google-drive', 'Wedding Photo Gallery', 'GoogleDrive')}
            disabled={sorted.length >= 40}
          >
            <Plus className="w-4 h-4" />
            <span>Add Link</span>
          </GlassButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={sorted.length >= 40}
            onClick={() => handleAddLink('google-drive', 'Wedding Photo Gallery', 'Camera')}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#09090B] hover:border-black/30 transition-colors inline-flex items-center gap-1.5"
          >
            <GoogleDriveMark className="w-3.5 h-3.5" />
            <span>+ Google Drive</span>
          </button>
          <button
            type="button"
            disabled={sorted.length >= 40}
            onClick={() => handleAddLink('website', 'Wedding Website', 'Globe')}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#09090B] hover:border-black/30 transition-colors inline-flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>+ Website</span>
          </button>
          <button
            type="button"
            disabled={sorted.length >= 40}
            onClick={() => handleAddLink('facebook', 'Facebook', 'Facebook')}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#09090B] hover:border-black/30 transition-colors inline-flex items-center gap-1.5"
          >
            <Facebook className="w-3.5 h-3.5" />
            <span>+ Facebook</span>
          </button>
          <button
            type="button"
            disabled={sorted.length >= 40}
            onClick={() => handleAddLink('instagram', 'Instagram', 'Instagram')}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#09090B] hover:border-black/30 transition-colors inline-flex items-center gap-1.5"
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>+ Instagram</span>
          </button>
          <button
            type="button"
            disabled={sorted.length >= 40}
            onClick={() => handleAddLink('tiktok', 'TikTok', 'TikTok')}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#09090B] hover:border-black/30 transition-colors inline-flex items-center gap-1.5"
          >
            <TikTokMark className="w-3.5 h-3.5" />
            <span>+ TikTok</span>
          </button>
        </div>
      </GlassCard>

      {uploadErr && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {sorted.length === 0 ? (
        <GlassCard opacity={84} blur={18} radius={22} className="p-6 text-center space-y-3">
          <p className="font-brand-serif text-xl font-semibold text-[#09090B]">
            No links added yet
          </p>
          <p className="text-xs text-[#52525B] max-w-md mx-auto leading-relaxed">
            Click <strong>Add Link</strong> or choose a quick preset above for Google Drive, Website, Facebook, Instagram, or TikTok.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {sorted.map((link, idx) => {
            const isEditing = editingId === link.id;
            const urlValid = isValidHttpUrl(link.url);
            const detectedType = detectWeddingLinkType(link.url);
            const meta = LINK_TYPE_META[link.linkType] || LINK_TYPE_META.website;

            return (
              <GlassCard
                key={link.id}
                opacity={86}
                blur={18}
                radius={22}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className={`p-4 transition-all ${
                  dragIndex === idx ? 'opacity-50 scale-[0.99]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      className="cursor-grab active:cursor-grabbing text-[#52525B] p-1"
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>

                    <div className="w-10 h-10 rounded-xl bg-white border border-black/10 flex items-center justify-center text-[#09090B] overflow-hidden shrink-0">
                      {link.iconUrl ? (
                        <img
                          src={link.iconUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        resolveLinkIcon(link.icon || meta.icon, 'w-4 h-4')
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : link.id)}
                      className="min-w-0 text-left flex-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#09090B] truncate">
                          {link.title || 'Untitled Link'}
                        </span>
                        {link.featured && (
                          <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-[#52525B] truncate">
                        {meta.label.replace(' Link', '')}
                        {link.url ? ` · ${link.url}` : ' · Add destination URL'}
                        {!link.visible ? ' · Hidden' : ''}
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Highlight featured link"
                      title="Highlight link"
                      onClick={() => handleUpdate(link.id, { featured: !link.featured })}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        link.featured
                          ? 'bg-amber-100 text-amber-700'
                          : 'text-[#52525B] hover:bg-black/5'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${link.featured ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === sorted.length - 1}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <label
                      className="inline-flex items-center cursor-pointer ml-1"
                      title="Toggle link visibility"
                    >
                      <input
                        type="checkbox"
                        checked={link.visible}
                        onChange={(e) => handleUpdate(link.id, { visible: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-6 bg-zinc-300 peer-checked:bg-[#09090B] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-4 pt-4 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Link Title
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={link.title}
                        onChange={(e) => handleUpdate(link.id, { title: e.target.value })}
                        placeholder={meta.defaultTitle}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Link Type
                      </label>
                      <select
                        value={link.linkType}
                        onChange={(e) => {
                          const nextType = e.target.value as WeddingLinkType;
                          const nextMeta = LINK_TYPE_META[nextType];
                          handleUpdate(link.id, {
                            linkType: nextType,
                            icon: nextMeta.icon,
                          });
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      >
                        <option value="google-drive">Google Drive Link</option>
                        <option value="website">Website Link</option>
                        <option value="facebook">Facebook</option>
                        <option value="instagram">Instagram</option>
                        <option value="tiktok">TikTok</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-medium text-[#09090B]">
                          Destination URL
                        </label>
                        {link.url && (
                          <span
                            className={`text-[11px] font-medium inline-flex items-center gap-1 ${
                              urlValid ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {urlValid && <CheckCircle2 className="w-3 h-3" />}
                            <span>
                              {!urlValid
                                ? 'Enter a valid https:// URL'
                                : detectedType
                                  ? `Valid ${LINK_TYPE_META[detectedType].label.replace(' Link', '')} URL`
                                  : 'Valid HTTPS URL'}
                            </span>
                          </span>
                        )}
                      </div>
                      <input
                        type="url"
                        maxLength={1000}
                        value={link.url}
                        onChange={(e) => {
                          const nextUrl = e.target.value;
                          const detected = detectWeddingLinkType(nextUrl);
                          const patch: Partial<WeddingLink> = { url: nextUrl };
                          if (detected && link.linkType !== detected) {
                            patch.linkType = detected;
                            patch.icon = LINK_TYPE_META[detected].icon;
                          }
                          handleUpdate(link.id, patch);
                        }}
                        placeholder={meta.placeholder}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Short Subtitle (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={link.description || ''}
                        onChange={(e) =>
                          handleUpdate(link.id, { description: e.target.value })
                        }
                        placeholder={meta.defaultDesc}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1.5">
                        Icon
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {LINK_ICON_OPTIONS.map((iconName) => (
                          <button
                            key={iconName}
                            type="button"
                            onClick={() => handleUpdate(link.id, { icon: iconName })}
                            title={iconName}
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                              link.icon === iconName
                                ? 'bg-[#09090B] text-white border-[#09090B]'
                                : 'bg-white text-[#52525B] border-black/10 hover:text-[#09090B]'
                            }`}
                          >
                            {resolveLinkIcon(iconName, 'w-4 h-4')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Thumbnail Photo (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={120000}
                          value={link.iconUrl || ''}
                          onChange={(e) =>
                            handleUpdate(link.id, { iconUrl: e.target.value })
                          }
                          placeholder="Paste image URL or upload a thumbnail"
                          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                        />
                        <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#09090B] cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingId === link.id ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleIconUpload(link.id, e)}
                          />
                        </label>
                        {link.iconUrl && (
                          <button
                            type="button"
                            onClick={() => handleUpdate(link.id, { iconUrl: '' })}
                            className="px-2.5 py-2 rounded-xl border border-black/10 bg-white text-xs text-[#52525B] hover:text-[#09090B]"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(link)}
                        disabled={sorted.length >= 40}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] px-3 py-2 rounded-xl hover:bg-black/5 transition-colors disabled:opacity-40"
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(link.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-900 px-3 py-2 rounded-xl hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Link</span>
                      </button>
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
