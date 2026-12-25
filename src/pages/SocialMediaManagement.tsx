import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { SocialLink, SocialPlatform } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { resolveSocialIcon } from '../components/IconResolver';

interface SocialMediaManagementProps {
  socials: SocialLink[];
  onChange: (next: SocialLink[]) => void;
}

const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string; placeholder: string }[] = [
  { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/your-page' },
  { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/your-handle' },
  { value: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@your-handle' },
  { value: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@your-channel' },
  { value: 'messenger', label: 'Messenger', placeholder: 'https://m.me/your-page' },
  { value: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/15550192834' },
  { value: 'email', label: 'Email', placeholder: 'mailto:hello@mstudios.com' },
  { value: 'phone', label: 'Telephone', placeholder: 'tel:+15550192834' },
];

export function SocialMediaManagement({ socials, onChange }: SocialMediaManagementProps) {
  const sorted = [...socials].sort((a, b) => a.order - b.order);

  const commit = (list: SocialLink[]) => {
    onChange(list.map((s, idx) => ({ ...s, order: idx })));
  };

  const handleAdd = () => {
    commit([
      ...sorted,
      {
        id: `soc-${Date.now()}`,
        platform: 'instagram',
        label: 'Instagram',
        url: '',
        enabled: true,
        order: sorted.length,
      },
    ]);
  };

  const handleUpdate = (id: string, patch: Partial<SocialLink>) => {
    commit(sorted.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    commit(copy);
  };

  return (
    <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Social Media &amp; Contact
          </h2>
          <p className="text-xs text-[#78664F]">
            Only platforms with valid destinations appear on your public page
          </p>
        </div>
        <GlassButton
          size="sm"
          variant="primary"
          onClick={handleAdd}
          disabled={sorted.length >= 20}
        >
          <Plus className="w-4 h-4" />
          <span>Add Account</span>
        </GlassButton>
      </div>

      <div className="space-y-3">
        {sorted.map((soc, idx) => (
          <div
            key={soc.id}
            className="p-3.5 rounded-2xl bg-[#FFFFFF]/80 border border-[#C8B69D]/45 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#F2E9DC] border border-[#C8B69D]/55 flex items-center justify-center text-[#514536] shrink-0">
                {resolveSocialIcon(soc.platform, 'w-4 h-4')}
              </div>
              <select
                value={soc.platform}
                onChange={(e) => {
                  const platform = e.target.value as SocialPlatform;
                  const meta = SOCIAL_PLATFORMS.find((p) => p.value === platform);
                  handleUpdate(soc.id, {
                    platform,
                    label: meta?.label || soc.label,
                  });
                }}
                className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs font-medium text-[#514536]"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              maxLength={1000}
              value={soc.url}
              onChange={(e) => handleUpdate(soc.id, { url: e.target.value })}
              placeholder={
                SOCIAL_PLATFORMS.find((p) => p.value === soc.platform)?.placeholder || 'https://...'
              }
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#C8B69D]/55 text-xs text-[#514536]"
            />

            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === sorted.length - 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78664F] hover:bg-[#F2E9DC] disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <label className="inline-flex items-center cursor-pointer mx-1" title="Enable platform">
                <input
                  type="checkbox"
                  checked={soc.enabled}
                  onChange={(e) => handleUpdate(soc.id, { enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#C8B69D]/65 peer-checked:bg-[#514536] rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
              </label>
              <button
                type="button"
                aria-label="Delete account"
                onClick={() => commit(sorted.filter((item) => item.id !== soc.id))}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
