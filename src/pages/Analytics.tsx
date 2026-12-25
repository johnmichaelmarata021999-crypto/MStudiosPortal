import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import {
  clearAllAnalyticsEvents,
  createEmptyAnalyticsSummary,
  fetchAnalyticsSummary,
} from '../services/analyticsService';
import { AnalyticsSummary } from '../types/portal';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';

function formatEventType(type: string): string {
  if (type === 'page_view') return 'Page view';
  if (type === 'link_click') return 'Link click';
  if (type === 'service_click') return 'Service click';
  if (type === 'portfolio_view') return 'Portfolio view';
  return type;
}

export function Analytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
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

  const handleClearAll = async () => {
    setClearing(true);
    setErrorMsg('');
    try {
      await clearAllAnalyticsEvents();
      setSummary(createEmptyAnalyticsSummary());
      setConfirmClear(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to clear recent activity.');
    } finally {
      setClearing(false);
    }
  };

  const maxDaily = summary
    ? Math.max(
        1,
        ...summary.dailyActivity.map((d) => Math.max(d.views, d.clicks))
      )
    : 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-brand-serif text-2xl font-semibold text-[#514536]">
            Portal Analytics
          </h2>
          <p className="text-xs text-[#78664F]">
            Real visit and engagement metrics recorded from your public portal
          </p>
        </div>
        <div className="flex items-center gap-2">
          {summary && summary.recentEvents.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <GlassButton size="sm" variant="primary" onClick={handleClearAll} disabled={clearing}>
                  <span>{clearing ? 'Clearing...' : 'Confirm Clear'}</span>
                </GlassButton>
                <GlassButton
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmClear(false)}
                  disabled={clearing}
                >
                  <span>Cancel</span>
                </GlassButton>
              </div>
            ) : (
              <GlassButton size="sm" variant="outline" onClick={() => setConfirmClear(true)}>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Activity</span>
              </GlassButton>
            )
          )}
          <GlassButton size="sm" variant="secondary" onClick={load} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </GlassButton>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-[#F2E9DC] border border-[#C8B69D]/60 text-xs text-[#514536]">
          {errorMsg}
        </div>
      )}

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <GlassCard opacity={86} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#78664F]">
            Total Page Views
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#514536] mt-1 tabular-nums">
            {summary?.totalViews ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={86} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#78664F]">
            Unique Sessions
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#514536] mt-1 tabular-nums">
            {summary?.uniqueSessions ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={86} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#78664F]">
            Total Link Clicks
          </div>
          <div className="font-brand-serif text-3xl font-semibold text-[#514536] mt-1 tabular-nums">
            {summary?.totalClicks ?? 0}
          </div>
        </GlassCard>

        <GlassCard opacity={86} blur={16} radius={20} className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#78664F]">
            Most Popular Link
          </div>
          <div className="text-sm font-semibold text-[#514536] mt-2 truncate">
            {summary?.clicksByLink[0]?.label || 'No clicks yet'}
          </div>
        </GlassCard>
      </div>

      {/* 7-Day Activity Chart */}
      <GlassCard opacity={86} blur={18} radius={24} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-semibold text-[#514536]">
            Daily Activity (Last 7 Days)
          </h3>
          <div className="flex items-center gap-4 text-[11px] text-[#78664F]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#514536]" />
              Views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#C8B69D]" />
              Clicks
            </span>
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
                    className="w-3 rounded-t-md bg-[#514536] transition-all"
                    style={{ height: `${day.views > 0 ? Math.max(8, viewH) : 2}%` }}
                    title={`${day.views} views`}
                  />
                  <div
                    className="w-3 rounded-t-md bg-[#C8B69D] transition-all"
                    style={{ height: `${day.clicks > 0 ? Math.max(8, clickH) : 2}%` }}
                    title={`${day.clicks} clicks`}
                  />
                </div>
                <span className="text-[10px] text-[#78664F] tabular-nums">
                  {day.dateKey.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Link & Service Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard opacity={86} blur={16} radius={22} className="p-5">
          <h3 className="text-sm font-semibold text-[#514536] mb-3">
            Clicks per Link
          </h3>
          {summary && summary.clicksByLink.length > 0 ? (
            <div className="divide-y divide-[#C8B69D]/35">
              {summary.clicksByLink.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#514536] font-medium truncate">
                    {item.label}
                  </span>
                  <span className="text-[#78664F] font-semibold tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#78664F]">
              Link click data will appear as visitors interact with your portal.
            </p>
          )}
        </GlassCard>

        <GlassCard opacity={86} blur={16} radius={22} className="p-5">
          <h3 className="text-sm font-semibold text-[#514536] mb-3">
            Popular Services
          </h3>
          {summary && summary.popularServices.length > 0 ? (
            <div className="divide-y divide-[#C8B69D]/35">
              {summary.popularServices.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#514536] font-medium truncate">
                    {item.label}
                  </span>
                  <span className="text-[#78664F] font-semibold tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#78664F]">
              Service interest counts will appear here once visitors explore services.
            </p>
          )}
        </GlassCard>
      </div>

      {/* Recent Activity */}
      <GlassCard opacity={86} blur={16} radius={22} className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#514536]">
            Recent Activity
          </h3>
          {summary && summary.recentEvents.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          )}
        </div>
        {summary && summary.recentEvents.length > 0 ? (
          <div className="divide-y divide-[#C8B69D]/30">
            {summary.recentEvents.slice(0, 10).map((evt, idx) => (
              <div
                key={evt.id || `${evt.type}-${idx}`}
                className="py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-semibold text-[#514536]">
                    {formatEventType(evt.type)}
                  </span>
                  {evt.targetLabel && (
                    <span className="text-[#78664F]"> · {evt.targetLabel}</span>
                  )}
                </div>
                <span className="text-[11px] text-[#78664F] tabular-nums shrink-0">
                  {evt.dateKey}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#78664F]">
            Recent portal visits and link clicks will appear here in real time.
          </p>
        )}
      </GlassCard>
    </div>
  );
}
