import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import { PromotionItem } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface PromotionsManagementProps {
  promotions: PromotionItem[];
  onChange: (next: PromotionItem[]) => void;
}

export function PromotionsManagement({ promotions, onChange }: PromotionsManagementProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const addPromotion = () => {
    const next: PromotionItem = {
      id: `promo-${Date.now()}`,
      title: 'Seasonal Photography Offer',
      subtitle: 'Add details for your limited-time M Studios promotion.',
      bannerUrl: '',
      ctaLabel: 'Book Offer',
      url: '#book',
      visible: true,
      startDate: '',
      endDate: '',
    };
    onChange([next, ...promotions]);
  };

  const handleUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      onChange(promotions.map((p) => (p.id === id ? { ...p, bannerUrl: url } : p)));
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
            Promotions
          </h2>
          <p className="text-xs text-[#78664F]">
            Schedule promotional banners with custom titles, links, and visibility dates
          </p>
        </div>
        <GlassButton
          size="sm"
          variant="primary"
          onClick={addPromotion}
          disabled={promotions.length >= 15}
        >
          <Plus className="w-4 h-4" />
          <span>Add Promotion</span>
        </GlassButton>
      </div>

      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {promotions.length === 0 ? (
        <GlassCard opacity={84} blur={16} radius={22} className="p-10 text-center text-xs text-[#78664F]">
          No promotions created yet. Click "Add Promotion" to feature a seasonal offer.
        </GlassCard>
      ) : (
        promotions.map((promo) => (
          <GlassCard key={promo.id} opacity={86} blur={16} radius={22} className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#514536] truncate">{promo.title}</span>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#514536] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promo.visible}
                    onChange={(e) =>
                      onChange(
                        promotions.map((p) =>
                          p.id === promo.id ? { ...p, visible: e.target.checked } : p
                        )
                      )
                    }
                    className="accent-[#514536]"
                  />
                  <span>Visible</span>
                </label>
                <button
                  type="button"
                  aria-label="Delete promotion"
                  onClick={() => onChange(promotions.filter((p) => p.id !== promo.id))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                maxLength={120}
                value={promo.title}
                onChange={(e) =>
                  onChange(
                    promotions.map((p) => (p.id === promo.id ? { ...p, title: e.target.value } : p))
                  )
                }
                placeholder="Promotion Title"
                className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
              />
              <input
                type="text"
                maxLength={60}
                value={promo.ctaLabel}
                onChange={(e) =>
                  onChange(
                    promotions.map((p) =>
                      p.id === promo.id ? { ...p, ctaLabel: e.target.value } : p
                    )
                  )
                }
                placeholder="Button Label"
                className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
              />
              <textarea
                rows={2}
                maxLength={280}
                value={promo.subtitle}
                onChange={(e) =>
                  onChange(
                    promotions.map((p) =>
                      p.id === promo.id ? { ...p, subtitle: e.target.value } : p
                    )
                  )
                }
                placeholder="Promotional details"
                className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536] resize-none"
              />
              <input
                type="text"
                maxLength={1000}
                value={promo.url}
                onChange={(e) =>
                  onChange(
                    promotions.map((p) => (p.id === promo.id ? { ...p, url: e.target.value } : p))
                  )
                }
                placeholder="Promotion Link (https://... or #book)"
                className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
              />
              <div className="sm:col-span-2 flex gap-2">
                <input
                  type="text"
                  maxLength={120000}
                  value={promo.bannerUrl}
                  onChange={(e) =>
                    onChange(
                      promotions.map((p) =>
                        p.id === promo.id ? { ...p, bannerUrl: e.target.value } : p
                      )
                    )
                  }
                  placeholder="Promotional banner image URL or upload"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                />
                <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium text-[#514536] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingId === promo.id ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(promo.id, e)}
                  />
                </label>
              </div>
              <div>
                <label className="block text-[11px] text-[#78664F] mb-1">Start Date</label>
                <input
                  type="date"
                  value={promo.startDate}
                  onChange={(e) =>
                    onChange(
                      promotions.map((p) =>
                        p.id === promo.id ? { ...p, startDate: e.target.value } : p
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#78664F] mb-1">End Date</label>
                <input
                  type="date"
                  value={promo.endDate}
                  onChange={(e) =>
                    onChange(
                      promotions.map((p) =>
                        p.id === promo.id ? { ...p, endDate: e.target.value } : p
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
                />
              </div>
            </div>
          </GlassCard>
        ))
      )}
    </div>
  );
}
