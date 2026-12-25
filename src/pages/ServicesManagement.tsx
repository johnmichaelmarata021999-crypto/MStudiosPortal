import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { PhotographyService } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface ServicesManagementProps {
  services: PhotographyService[];
  onChange: (next: PhotographyService[]) => void;
}

export function ServicesManagement({ services, onChange }: ServicesManagementProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const sorted = [...services].sort((a, b) => a.order - b.order);

  const commit = (list: PhotographyService[]) => {
    onChange(list.map((s, idx) => ({ ...s, order: idx })));
  };

  const addService = () => {
    commit([
      ...sorted,
      {
        id: `srv-${Date.now()}`,
        title: 'New Photography Service',
        category: 'Portrait',
        description: 'Describe what is included in this photography session.',
        price: '',
        thumbnailUrl: '',
        inquiryUrl: '#contact',
        bookingUrl: '#book',
        enabled: true,
        order: sorted.length,
      },
    ]);
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    commit(copy);
  };

  const handleUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      commit(sorted.map((s) => (s.id === id ? { ...s, thumbnailUrl: url } : s)));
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
            Photography Services
          </h2>
          <p className="text-xs text-[#78664F]">
            Edit descriptions, pricing, images, and booking links for your services
          </p>
        </div>
        <GlassButton size="sm" variant="primary" onClick={addService} disabled={sorted.length >= 20}>
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </GlassButton>
      </div>

      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {sorted.map((srv, idx) => (
        <GlassCard key={srv.id} opacity={86} blur={16} radius={22} className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#514536] truncate">{srv.title}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => move(idx, 1)}
                disabled={idx === sorted.length - 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <label className="inline-flex items-center cursor-pointer mx-1" title="Enable service">
                <input
                  type="checkbox"
                  checked={srv.enabled}
                  onChange={(e) =>
                    commit(sorted.map((s) => (s.id === srv.id ? { ...s, enabled: e.target.checked } : s)))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#C8B69D]/65 peer-checked:bg-[#514536] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
              </label>
              <button
                type="button"
                aria-label="Delete service"
                onClick={() => commit(sorted.filter((s) => s.id !== srv.id))}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={100}
              value={srv.title}
              onChange={(e) =>
                commit(sorted.map((s) => (s.id === srv.id ? { ...s, title: e.target.value } : s)))
              }
              placeholder="Service Title"
              className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
            />
            <input
              type="text"
              maxLength={60}
              value={srv.category}
              onChange={(e) =>
                commit(sorted.map((s) => (s.id === srv.id ? { ...s, category: e.target.value } : s)))
              }
              placeholder="Category"
              className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
            />
            <input
              type="text"
              maxLength={60}
              value={srv.price}
              onChange={(e) =>
                commit(sorted.map((s) => (s.id === srv.id ? { ...s, price: e.target.value } : s)))
              }
              placeholder="Optional pricing"
              className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
            />
            <input
              type="text"
              maxLength={1000}
              value={srv.bookingUrl}
              onChange={(e) =>
                commit(sorted.map((s) => (s.id === srv.id ? { ...s, bookingUrl: e.target.value } : s)))
              }
              placeholder="Booking URL or #book"
              className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
            />
            <textarea
              rows={2}
              maxLength={300}
              value={srv.description}
              onChange={(e) =>
                commit(sorted.map((s) => (s.id === srv.id ? { ...s, description: e.target.value } : s)))
              }
              placeholder="Short description"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536] resize-none"
            />
            <div className="sm:col-span-2 flex gap-2">
              <input
                type="text"
                maxLength={120000}
                value={srv.thumbnailUrl}
                onChange={(e) =>
                  commit(
                    sorted.map((s) => (s.id === srv.id ? { ...s, thumbnailUrl: e.target.value } : s))
                  )
                }
                placeholder="Thumbnail URL or upload image"
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
              />
              <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingId === srv.id ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUpload(srv.id, e)}
                />
              </label>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
