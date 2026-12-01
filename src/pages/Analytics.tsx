import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchAnalyticsSummary } from '../services/analyticsService';
import { AnalyticsSummary } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

export function Analytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAnalyticsSummary();
      setSummary(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const maxDaily = summary
    ? Math.max(
        1,
        ...summary.dailyActivity.map((d) => Math.max(d.views, d.clicks))
      )
    : 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
            Portal Analytics
          </h2>
          <p className="text-xs text-[#52525B]">
            Privacy-conscious visit & link engagement metrics (no visitor PII collected)
          </p>
        </div>
        <GlassButton size="sm" variant="secondary" onClick={load} disabled={loading}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </GlassButton>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-zinc-100 border border-black/15 text-xs text-[#09090B]">
          {errorMsg}
        </div>
      )}

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <GlassCard opacity={84} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Total Page Views
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#09090B] mt-1 tabular-nums">
            {summary?.totalViews ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={84} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Unique Sessions
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#09090B] mt-1 tabular-nums">
            {summary?.uniqueSessions ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={84} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Total Link Clicks
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#09090B] mt-1 tabular-nums">
            {summary?.totalClicks ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={84} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Top Link
          </div>
          <div className="text-sm font-semibold text-[#09090B] mt-2 truncate">
            {summary?.clicksByLink[0]?.label || 'No clicks yet'}
          </div>
        </GlassCard>
      </div>

      {/* 7-Day Activity Chart */}
      <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#09090B]">
            Daily Activity (Last 7 Days)
          </h3>
          <div className="flex items-center gap-4 text-[11px] text-[#52525B]">
            <span>Black: Views</span>
            <span>Silver: Clicks</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
          {(summary?.dailyActivity || []).map((day) => {
            const viewH = Math.round((day.views / maxDaily) * 100);
            const clickH = Math.round((day.clicks / maxDaily) * 100);
            return (
              <div key={day.dateKey} className="flex flex-col items-center h-full justify-end gap-1.5">
                <div className="w-full flex items-end justify-center gap-1 h-28">
                  <div
                    className="w-3 rounded-t-md bg-[#09090B] transition-all"
                    style={{ height: `${Math.max(4, viewH)}%` }}
                    title={`${day.views} views`}
                  />
                  <div
                    className="w-3 rounded-t-md bg-[#A1A1AA] transition-all"
                    style={{ height: `${Math.max(4, clickH)}%` }}
                    title={`${day.clicks} clicks`}
                  />
                </div>
                <span className="text-[10px] text-[#52525B] tabular-nums">
                  {day.dateKey.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Link & Service Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard opacity={84} blur={16} radius={22} className="p-5">
          <h3 className="text-sm font-semibold text-[#09090B] mb-3">
            Clicks per Link
          </h3>
          {summary && summary.clicksByLink.length > 0 ? (
            <div className="divide-y divide-black/10">
              {summary.clicksByLink.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#09090B] font-medium truncate">
                    {item.label}
                  </span>
                  <span className="text-[#52525B] font-semibold tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#52525B]">
              Link click data will appear as visitors interact with your portal.
            </p>
          )}
        </GlassCard>

        <GlassCard opacity={84} blur={16} radius={22} className="p-5">
          <h3 className="text-sm font-semibold text-[#09090B] mb-3">
            Popular Services
          </h3>
          {summary && summary.popularServices.length > 0 ? (
            <div className="divide-y divide-black/10">
              {summary.popularServices.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#09090B] font-medium truncate">
                    {item.label}
                  </span>
                  <span className="text-[#52525B] font-semibold tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#52525B]">
              Service interest counts will appear here once visitors explore services.
            </p>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
