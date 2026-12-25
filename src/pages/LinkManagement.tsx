import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import {
  AppearanceSettings,
  ButtonStyleType,
  LinkActionType,
  LinkAnimationType,
  LinkEdgeLightType,
  PortalLink,
} from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import {
  getLinkIconColors,
  LINK_ICON_OPTIONS,
  resolveLinkIcon,
} from '../components/IconResolver';
import {
  LINK_ANIMATION_OPTIONS,
  LINK_EDGE_LIGHT_OPTIONS,
  LinkButton,
} from '../components/LinkButton';

interface LinkManagementProps {
  links: PortalLink[];
  appearance?: AppearanceSettings;
  onChange: (nextLinks: PortalLink[]) => void;
}

const STYLE_LABELS: { value: ButtonStyleType; label: string }[] = [
  { value: 'standard-glass', label: 'Standard Glass' },
  { value: 'premium-glass', label: 'Premium Glass' },
  { value: 'minimal-outline', label: 'Minimal Outline' },
  { value: 'image-thumbnail', label: 'Image Thumbnail Button' },
  { value: 'featured-promo', label: 'Featured Promotional Button' },
];

const ACTION_LABELS: { value: LinkActionType; label: string }[] = [
  { value: 'external', label: 'External URL' },
  { value: 'booking', label: 'Open Photoshoot Booking' },
  { value: 'portfolio', label: 'Open Portfolio Gallery' },
  { value: 'services', label: 'Go to Services' },
  { value: 'contact', label: 'Open Message Form' },
  { value: 'location', label: 'Open Location & Hours' },
  { value: 'promotions', label: 'Jump to Promotions' },
];

export function LinkManagement({ links, appearance, onChange }: LinkManagementProps) {
  const [editingId, setEditingId] = useState<string | null>(links[0]?.id || null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const sorted = [...links].sort((a, b) => a.order - b.order);

  const commitOrder = (list: PortalLink[]) => {
    onChange(list.map((item, idx) => ({ ...item, order: idx })));
  };

  const handleAddLink = () => {
    const newId = `link-${Date.now()}`;
    const next: PortalLink = {
      id: newId,
      title: 'NEW STUDIO LINK',
      url: '',
      description: '',
      icon: 'Link',
      thumbnailUrl: '',
      enabled: true,
      style: 'standard-glass',
      edgeLight: 'none',
      animation: 'none',
      featured: false,
      openInNewTab: true,
      actionType: 'external',
      order: sorted.length,
    };
    commitOrder([next, ...sorted]);
    setEditingId(newId);
  };

  const handleUpdate = (id: string, patch: Partial<PortalLink>) => {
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

  const handleThumbUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      handleUpdate(id, { thumbnailUrl: url, style: 'image-thumbnail' });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Thumbnail upload failed.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Link Management
          </h2>
          <p className="text-xs text-[#78664F]">
            Drag links or use arrows to reorder · Add up to 30 portal buttons
          </p>
        </div>
        <GlassButton
          variant="primary"
          size="sm"
          onClick={handleAddLink}
          disabled={sorted.length >= 30}
        >
          <Plus className="w-4 h-4" />
          <span>Add Link</span>
        </GlassButton>
      </div>

      {uploadErr && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      <div className="space-y-3">
        {sorted.map((link, idx) => {
          const isEditing = editingId === link.id;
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
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className="cursor-grab active:cursor-grabbing text-[#78664F] p-1"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <div
                    className="w-9 h-9 rounded-xl border border-[#C8B69D]/45 flex items-center justify-center shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: link.thumbnailUrl
                        ? '#F2E9DC'
                        : getLinkIconColors(link.icon).softBg,
                    }}
                  >
                    {link.thumbnailUrl ? (
                      <img
                        src={link.thumbnailUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      resolveLinkIcon(link.icon, 'w-[18px] h-[18px]')
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : link.id)}
                    className="min-w-0 text-left flex-1"
                  >
                    <div className="text-sm font-semibold text-[#514536] truncate flex items-center gap-1.5">
                      <span className="truncate">{link.title || 'Untitled Link'}</span>
                      {link.featured && (
                        <Star className="w-3.5 h-3.5 text-[#514536] fill-[#C8B69D] shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-[#78664F] truncate">
                      {link.actionType === 'external'
                        ? link.url || 'No destination URL set yet'
                        : `Action: ${link.actionType}`}
                      {link.edgeLight && link.edgeLight !== 'none'
                        ? ` · ${
                            LINK_EDGE_LIGHT_OPTIONS.find((e) => e.value === link.edgeLight)
                              ?.label || link.edgeLight
                          } Edge`
                        : ''}
                      {link.animation &&
                      link.animation !== 'none' &&
                      (link.animation as string) !== 'running-light'
                        ? ` · ${
                            LINK_ANIMATION_OPTIONS.find((a) => a.value === link.animation)?.label ||
                            link.animation
                          }`
                        : ''}
                      {!link.enabled ? ' · Disabled' : ''}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#514536]/10 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === sorted.length - 1}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#514536]/10 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <label className="inline-flex items-center cursor-pointer ml-1" title="Enable or disable link">
                    <input
                      type="checkbox"
                      checked={link.enabled}
                      onChange={(e) => handleUpdate(link.id, { enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-[#C8B69D]/60 peer-checked:bg-[#514536] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-[#FFFFFF] after:transition-transform peer-checked:after:translate-x-4" />
                  </label>
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 pt-4 border-t border-[#C8B69D]/35 space-y-4">
                  {/* Live Button Preview */}
                  {appearance && (
                    <div className="p-4 rounded-2xl bg-[#F2E9DC]/70 border border-[#C8B69D]/40 overflow-visible">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#78664F]">
                          Button Preview
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#514536]">
                          {link.edgeLight && link.edgeLight !== 'none' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFFFF]/85 border border-[#C8B69D]/55">
                              <Zap className="w-3 h-3" />
                              <span>
                                {
                                  LINK_EDGE_LIGHT_OPTIONS.find((e) => e.value === link.edgeLight)
                                    ?.label
                                }
                              </span>
                            </span>
                          )}
                          {link.animation &&
                            link.animation !== 'none' &&
                            (link.animation as string) !== 'running-light' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFFFF]/85 border border-[#C8B69D]/55">
                                <Sparkles className="w-3 h-3" />
                                <span>
                                  {
                                    LINK_ANIMATION_OPTIONS.find((a) => a.value === link.animation)
                                      ?.label
                                  }
                                </span>
                              </span>
                            )}
                        </div>
                      </div>
                      <LinkButton
                        link={link}
                        appearance={appearance}
                        compact
                        forceAnimate
                        onActivate={(_l, e) => e.preventDefault()}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Button Title
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={link.title}
                        onChange={(e) => handleUpdate(link.id, { title: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Behavior / Action
                      </label>
                      <select
                        value={link.actionType}
                        onChange={(e) =>
                          handleUpdate(link.id, {
                            actionType: e.target.value as LinkActionType,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                      >
                        {ACTION_LABELS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Destination URL
                      </label>
                      <input
                        type="text"
                        maxLength={1000}
                        value={link.url}
                        onChange={(e) => handleUpdate(link.id, { url: e.target.value })}
                        placeholder="https://... or #book"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Optional Description
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={link.description || ''}
                        onChange={(e) =>
                          handleUpdate(link.id, { description: e.target.value })
                        }
                        placeholder="Short helpful context beneath the button title"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Button Design Style
                      </label>
                      <select
                        value={link.style}
                        onChange={(e) =>
                          handleUpdate(link.id, {
                            style: e.target.value as ButtonStyleType,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                      >
                        {STYLE_LABELS.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="block text-xs font-medium text-[#514536]">
                          Icon
                        </label>
                        <span className="text-[11px] text-[#78664F]">
                          Selected: <strong className="text-[#514536]">{link.icon}</strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {LINK_ICON_OPTIONS.map((iconName) => {
                          const active = link.icon === iconName;
                          const { softBg, color } = getLinkIconColors(iconName);
                          return (
                            <button
                              key={iconName}
                              type="button"
                              aria-pressed={active}
                              onClick={() => handleUpdate(link.id, { icon: iconName })}
                              className={`flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-xl border transition-all min-h-[60px] ${
                                active
                                  ? 'bg-[#FFFFFF] shadow-sm'
                                  : 'bg-[#FFFFFF]/80 border-[#C8B69D]/50 hover:bg-[#FFFFFF]'
                              }`}
                              style={{
                                borderColor: active ? color : undefined,
                                boxShadow: active ? `0 0 0 1.5px ${color}` : undefined,
                              }}
                            >
                              <span
                                className="w-8 h-8 rounded-lg flex items-center justify-center"
                                style={{ backgroundColor: softBg }}
                              >
                                {resolveLinkIcon(iconName, 'w-[18px] h-[18px]')}
                              </span>
                              <span className="text-[10.5px] font-medium text-[#514536] truncate max-w-full">
                                {iconName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-2 pt-1 space-y-4">
                      {/* Section 1: Edge Lights (8 presets + None) */}
                      <div className="p-3.5 rounded-2xl bg-[#F2E9DC]/55 border border-[#C8B69D]/40">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#514536]">
                            <Zap className="w-3.5 h-3.5 text-[#78664F]" />
                            <span>Edge Lights</span>
                          </label>
                          <span className="text-[11px] text-[#78664F]">
                            8 pill border light presets
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {LINK_EDGE_LIGHT_OPTIONS.map((opt) => {
                            const currentEdge =
                              link.edgeLight ||
                              ((link.animation as string) === 'running-light'
                                ? 'running-gold'
                                : 'none');
                            const active = currentEdge === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  handleUpdate(link.id, {
                                    edgeLight: opt.value as LinkEdgeLightType,
                                    animation:
                                      (link.animation as string) === 'running-light'
                                        ? 'none'
                                        : link.animation,
                                  })
                                }
                                className={`px-2.5 py-2 rounded-xl border text-left transition-colors min-h-[46px] ${
                                  active
                                    ? 'bg-[#514536] text-[#FFFFFF] border-[#514536]'
                                    : 'bg-[#FFFFFF]/88 text-[#514536] border-[#C8B69D]/55 hover:border-[#78664F]'
                                }`}
                              >
                                <div className="text-xs font-semibold leading-tight truncate">
                                  {opt.label}
                                </div>
                                <div
                                  className={`text-[10px] leading-tight mt-0.5 truncate ${
                                    active ? 'text-[#F2E9DC]/85' : 'text-[#78664F]'
                                  }`}
                                >
                                  {opt.hint}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Section 2: Soft Motion Presets (8 presets + None) */}
                      <div className="p-3.5 rounded-2xl bg-[#F2E9DC]/55 border border-[#C8B69D]/40">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#514536]">
                            <Sparkles className="w-3.5 h-3.5 text-[#78664F]" />
                            <span>Soft Motion Presets</span>
                          </label>
                          <span className="text-[11px] text-[#78664F]">
                            8 gentle motion presets
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {LINK_ANIMATION_OPTIONS.map((opt) => {
                            const currentAnim =
                              (link.animation as string) === 'running-light'
                                ? 'none'
                                : link.animation || 'none';
                            const active = currentAnim === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  handleUpdate(link.id, {
                                    animation: opt.value as LinkAnimationType,
                                  })
                                }
                                className={`px-2.5 py-2 rounded-xl border text-left transition-colors min-h-[46px] ${
                                  active
                                    ? 'bg-[#514536] text-[#FFFFFF] border-[#514536]'
                                    : 'bg-[#FFFFFF]/88 text-[#514536] border-[#C8B69D]/55 hover:border-[#78664F]'
                                }`}
                              >
                                <div className="text-xs font-semibold leading-tight truncate">
                                  {opt.label}
                                </div>
                                <div
                                  className={`text-[10px] leading-tight mt-0.5 truncate ${
                                    active ? 'text-[#F2E9DC]/85' : 'text-[#78664F]'
                                  }`}
                                >
                                  {opt.hint}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {appearance && appearance.animationsEnabled === false && (
                        <p className="text-[11px] text-[#78664F]">
                          Global animations are currently off in Appearance settings. Turn them on to show edge lights and motion on the live page.
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#514536] mb-1">
                        Optional Thumbnail URL or Upload
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          maxLength={120000}
                          value={link.thumbnailUrl || ''}
                          onChange={(e) =>
                            handleUpdate(link.id, { thumbnailUrl: e.target.value })
                          }
                          placeholder="https://... or upload image"
                          className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#C8B69D]/60 text-sm text-[#514536]"
                        />
                        <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingId === link.id ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleThumbUpload(link.id, e)}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#514536]">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={link.featured}
                            onChange={(e) =>
                              handleUpdate(link.id, {
                                featured: e.target.checked,
                                style: e.target.checked ? 'featured-promo' : link.style,
                              })
                            }
                            className="rounded border-[#C8B69D] accent-[#514536]"
                          />
                          <span>Feature Link</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={link.openInNewTab}
                            onChange={(e) =>
                              handleUpdate(link.id, { openInNewTab: e.target.checked })
                            }
                            className="rounded border-[#C8B69D] accent-[#514536]"
                          />
                          <span>Open in New Tab</span>
                        </label>
                      </div>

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
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
