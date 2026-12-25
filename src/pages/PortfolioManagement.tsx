import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Camera, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { PortfolioItem } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface PortfolioManagementProps {
  items: PortfolioItem[];
  onChange: (next: PortfolioItem[]) => void;
}

export function PortfolioManagement({ items, onChange }: PortfolioManagementProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const sorted = useMemo(() => [...items].sort((a, b) => a.order - b.order), [items]);
  const categories = useMemo(() => {
    const unique = Array.from(new Set(sorted.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [sorted]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'All') return sorted;
    return sorted.filter((p) => p.category === categoryFilter);
  }, [categoryFilter, sorted]);

  const commit = (list: PortfolioItem[]) => {
    onChange(list.map((p, idx) => ({ ...p, order: idx })));
  };

  const addItem = () => {
    commit([
      {
        id: `port-${Date.now()}`,
        title: 'Untitled Photograph',
        category: 'Portrait',
        imageUrl: '',
        aspectRatio: 'portrait',
        caption: '',
        visible: true,
        order: 0,
      },
      ...sorted,
    ]);
  };

  const move = (id: string, dir: -1 | 1) => {
    const idx = sorted.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    commit(copy);
  };

  const handleUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portfolio');
      commit(sorted.map((p) => (p.id === id ? { ...p, imageUrl: url } : p)));
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Upload failed.');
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
            Portfolio Gallery
          </h2>
          <p className="text-xs text-[#78664F]">
            Upload authentic M Studios photographs, assign categories, and manage visibility
          </p>
        </div>
        <GlassButton size="sm" variant="primary" onClick={addItem} disabled={sorted.length >= 50}>
          <Plus className="w-4 h-4" />
          <span>Add Photograph</span>
        </GlassButton>
      </div>

      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-[#514536] text-[#FBF8F3]'
                  : 'bg-[#FFFFFF]/80 text-[#78664F] border border-[#C8B69D]/45'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <GlassCard opacity={84} blur={16} radius={22} className="p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl mx-auto bg-[#F2E9DC] border border-[#C8B69D]/55 flex items-center justify-center text-[#78664F]">
            <Camera className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-[#514536]">No portfolio photographs yet</p>
          <p className="text-xs text-[#78664F]">
            Click "Add Photograph" to upload high-resolution M Studios work.
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const globalIdx = sorted.findIndex((p) => p.id === item.id);
            return (
              <GlassCard key={item.id} opacity={86} blur={16} radius={22} className="p-4 space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F2E9DC] border border-[#C8B69D]/45 flex items-center justify-center relative">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${item.visible === false ? 'opacity-45 grayscale' : ''}`}
                    />
                  ) : (
                    <span className="text-xs text-[#78664F]">Upload photograph below</span>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    maxLength={100}
                    value={item.title}
                    onChange={(e) =>
                      commit(
                        sorted.map((p) => (p.id === item.id ? { ...p, title: e.target.value } : p))
                      )
                    }
                    placeholder="Photograph Title"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                  />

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

                  <input
                    type="text"
                    maxLength={240}
                    value={item.caption}
                    onChange={(e) =>
                      commit(
                        sorted.map((p) => (p.id === item.id ? { ...p, caption: e.target.value } : p))
                      )
                    }
                    placeholder="Short caption or description"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                  />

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
                      placeholder="Image URL or upload"
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                    />
                    <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingId === item.id ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handleUpload(item.id, e)}
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Move earlier"
                        onClick={() => move(item.id, -1)}
                        disabled={globalIdx <= 0}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move later"
                        onClick={() => move(item.id, 1)}
                        disabled={globalIdx === sorted.length - 1}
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
                      aria-label="Delete photograph"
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
