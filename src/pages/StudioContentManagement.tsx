import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { uploadStudioImage } from '../services/uploadService';
import {
  PhotographyService,
  PortalState,
  PortfolioItem,
  PromotionItem,
} from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

interface StudioContentManagementProps {
  draft: PortalState;
  onChange: (next: PortalState) => void;
}

export function StudioContentManagement({
  draft,
  onChange,
}: StudioContentManagementProps) {
  const [subTab, setSubTab] = useState<'services' | 'portfolio' | 'promotions'>('services');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState('');

  const sortedServices = [...draft.services].sort((a, b) => a.order - b.order);
  const sortedPortfolio = [...draft.portfolio].sort((a, b) => a.order - b.order);

  const handleUpload = async (
    file: File,
    folder: 'portal' | 'portfolio',
    onSuccess: (url: string) => void,
    id: string
  ) => {
    setUploadingId(id);
    setUploadErr('');
    try {
      const url = await uploadStudioImage(file, folder);
      onSuccess(url);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingId(null);
    }
  };

  // Services helpers
  const commitServices = (list: PhotographyService[]) => {
    onChange({
      ...draft,
      services: list.map((s, idx) => ({ ...s, order: idx })),
    });
  };

  const addService = () => {
    commitServices([
      ...sortedServices,
      {
        id: `srv-${Date.now()}`,
        title: 'New Photography Service',
        category: 'Portrait',
        description: 'Describe what is included in this photography collection.',
        price: 'From $300',
        thumbnailUrl: '',
        inquiryUrl: '#contact',
        bookingUrl: '#book',
        enabled: true,
        order: sortedServices.length,
      },
    ]);
  };

  const moveService = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sortedServices.length) return;
    const copy = [...sortedServices];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    commitServices(copy);
  };

  // Portfolio helpers
  const commitPortfolio = (list: PortfolioItem[]) => {
    onChange({
      ...draft,
      portfolio: list.map((p, idx) => ({ ...p, order: idx })),
    });
  };

  const addPortfolioItem = () => {
    commitPortfolio([
      {
        id: `port-${Date.now()}`,
        title: 'New Portfolio Photograph',
        category: 'Editorial',
        imageUrl: '',
        aspectRatio: 'portrait',
        caption: '',
        order: 0,
      },
      ...sortedPortfolio,
    ]);
  };

  // Promotions helpers
  const addPromotion = () => {
    const next: PromotionItem = {
      id: `promo-${Date.now()}`,
      title: 'New Seasonal Promotion',
      subtitle: 'Limited-time offer for M Studios clients.',
      bannerUrl: '',
      ctaLabel: 'Book Offer',
      url: '#book',
      visible: true,
      startDate: '',
      endDate: '',
    };
    onChange({ ...draft, promotions: [next, ...draft.promotions] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-white/80 border border-black/10 w-fit">
        {(['services', 'portfolio', 'promotions'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSubTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-medium capitalize transition-colors ${
              subTab === tab
                ? 'bg-[#09090B] text-white'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadErr}
        </div>
      )}

      {subTab === 'services' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52525B]">
              Add, edit, price, and reorder photography service cards
            </p>
            <GlassButton size="sm" variant="primary" onClick={addService}>
              <Plus className="w-4 h-4" />
              <span>Add Service</span>
            </GlassButton>
          </div>

          {sortedServices.map((srv, idx) => (
            <GlassCard key={srv.id} opacity={84} blur={16} radius={22} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#09090B] truncate">
                  {srv.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveService(idx, -1)}
                    disabled={idx === 0}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveService(idx, 1)}
                    disabled={idx === sortedServices.length - 1}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <label className="inline-flex items-center cursor-pointer mx-1">
                    <input
                      type="checkbox"
                      checked={srv.enabled}
                      onChange={(e) =>
                        commitServices(
                          sortedServices.map((s) =>
                            s.id === srv.id ? { ...s, enabled: e.target.checked } : s
                          )
                        )
                      }
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-300 peer-checked:bg-[#09090B] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      commitServices(sortedServices.filter((s) => s.id !== srv.id))
                    }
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
                    commitServices(
                      sortedServices.map((s) =>
                        s.id === srv.id ? { ...s, title: e.target.value } : s
                      )
                    )
                  }
                  placeholder="Service Title"
                  className="px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                />
                <input
                  type="text"
                  maxLength={60}
                  value={srv.price}
                  onChange={(e) =>
                    commitServices(
                      sortedServices.map((s) =>
                        s.id === srv.id ? { ...s, price: e.target.value } : s
                      )
                    )
                  }
                  placeholder="Optional Pricing (e.g. From $350)"
                  className="px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                />
                <textarea
                  rows={2}
                  maxLength={300}
                  value={srv.description}
                  onChange={(e) =>
                    commitServices(
                      sortedServices.map((s) =>
                        s.id === srv.id ? { ...s, description: e.target.value } : s
                      )
                    )
                  }
                  placeholder="Short description"
                  className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B] resize-none"
                />
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    maxLength={1000}
                    value={srv.thumbnailUrl}
                    onChange={(e) =>
                      commitServices(
                        sortedServices.map((s) =>
                          s.id === srv.id ? { ...s, thumbnailUrl: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Service thumbnail URL"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                  />
                  <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingId === srv.id ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleUpload(
                            file,
                            'portal',
                            (url) =>
                              commitServices(
                                sortedServices.map((s) =>
                                  s.id === srv.id ? { ...s, thumbnailUrl: url } : s
                                )
                              ),
                            srv.id
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {subTab === 'portfolio' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52525B]">
              Upload high-resolution M Studios photographs to Firebase Storage
            </p>
            <GlassButton size="sm" variant="primary" onClick={addPortfolioItem}>
              <Plus className="w-4 h-4" />
              <span>Add Photograph</span>
            </GlassButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedPortfolio.map((item) => (
              <GlassCard key={item.id} opacity={84} blur={16} radius={22} className="p-4 space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F4F4F6] border border-black/10 flex items-center justify-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#52525B]">No image uploaded yet</span>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    maxLength={100}
                    value={item.title}
                    onChange={(e) =>
                      commitPortfolio(
                        sortedPortfolio.map((p) =>
                          p.id === item.id ? { ...p, title: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Photograph Title"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={60}
                      value={item.category}
                      onChange={(e) =>
                        commitPortfolio(
                          sortedPortfolio.map((p) =>
                            p.id === item.id ? { ...p, category: e.target.value } : p
                          )
                        )
                      }
                      placeholder="Category (Wedding, Portrait...)"
                      className="px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                    />
                    <select
                      value={item.aspectRatio}
                      onChange={(e) =>
                        commitPortfolio(
                          sortedPortfolio.map((p) =>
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
                      className="px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                      <option value="square">Square</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={1000}
                      value={item.imageUrl}
                      onChange={(e) =>
                        commitPortfolio(
                          sortedPortfolio.map((p) =>
                            p.id === item.id ? { ...p, imageUrl: e.target.value } : p
                          )
                        )
                      }
                      placeholder="Image URL or upload"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                    />
                    <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingId === item.id ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleUpload(
                              file,
                              'portfolio',
                              (url) =>
                                commitPortfolio(
                                  sortedPortfolio.map((p) =>
                                    p.id === item.id ? { ...p, imageUrl: url } : p
                                  )
                                ),
                              item.id
                            );
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        commitPortfolio(sortedPortfolio.filter((p) => p.id !== item.id))
                      }
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {subTab === 'promotions' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52525B]">
              Configure featured promotional banners with optional visibility dates
            </p>
            <GlassButton size="sm" variant="primary" onClick={addPromotion}>
              <Plus className="w-4 h-4" />
              <span>Add Promotion</span>
            </GlassButton>
          </div>

          {draft.promotions.map((promo) => (
            <GlassCard key={promo.id} opacity={84} blur={16} radius={22} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#09090B] truncate">
                  {promo.title}
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#09090B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={promo.visible}
                      onChange={(e) =>
                        onChange({
                          ...draft,
                          promotions: draft.promotions.map((p) =>
                            p.id === promo.id ? { ...p, visible: e.target.checked } : p
                          ),
                        })
                      }
                      className="accent-[#09090B]"
                    />
                    <span>Visible</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...draft,
                        promotions: draft.promotions.filter((p) => p.id !== promo.id),
                      })
                    }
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
                    onChange({
                      ...draft,
                      promotions: draft.promotions.map((p) =>
                        p.id === promo.id ? { ...p, title: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="Promotion Title"
                  className="px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                />
                <input
                  type="text"
                  maxLength={60}
                  value={promo.ctaLabel}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      promotions: draft.promotions.map((p) =>
                        p.id === promo.id ? { ...p, ctaLabel: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="Button Label"
                  className="px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                />
                <textarea
                  rows={2}
                  maxLength={280}
                  value={promo.subtitle}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      promotions: draft.promotions.map((p) =>
                        p.id === promo.id ? { ...p, subtitle: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="Promotional details"
                  className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B] resize-none"
                />
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    maxLength={1000}
                    value={promo.bannerUrl}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        promotions: draft.promotions.map((p) =>
                          p.id === promo.id ? { ...p, bannerUrl: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="Promotional banner image URL"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                  />
                  <label className="ms-glass-button px-3 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingId === promo.id ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleUpload(
                            file,
                            'portal',
                            (url) =>
                              onChange({
                                ...draft,
                                promotions: draft.promotions.map((p) =>
                                  p.id === promo.id ? { ...p, bannerUrl: url } : p
                                ),
                              }),
                            promo.id
                          );
                        }
                      }}
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] text-[#52525B] mb-1">
                    Optional Start Date
                  </label>
                  <input
                    type="date"
                    value={promo.startDate}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        promotions: draft.promotions.map((p) =>
                          p.id === promo.id ? { ...p, startDate: e.target.value } : p
                        ),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#52525B] mb-1">
                    Optional End Date
                  </label>
                  <input
                    type="date"
                    value={promo.endDate}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        promotions: draft.promotions.map((p) =>
                          p.id === promo.id ? { ...p, endDate: e.target.value } : p
                        ),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#09090B]"
                  />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
