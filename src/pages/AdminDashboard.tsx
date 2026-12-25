import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Camera,
  CheckCircle2,
  ExternalLink,
  Eye,
  Gift,
  Globe,
  Images,
  Inbox,
  LayoutDashboard,
  Link2,
  LogOut,
  Palette,
  QrCode,
  Save,
  Send,
  Settings,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  clearAllAnalyticsEvents,
  createEmptyAnalyticsSummary,
  fetchAnalyticsSummary,
} from '../services/analyticsService';
import { logoutUser } from '../services/authService';
import {
  deleteInquiry,
  getDraftPortal,
  listInquiries,
  publishPortalChanges,
  saveDraftPortal,
  updateInquiryStatus,
} from '../services/portalService';
import {
  AnalyticsSummary,
  InquirySubmission,
  PortalState,
} from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { applyThemeToDocument } from '../utils/themes';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { MobilePreview } from '../components/MobilePreview';
import { MStudiosMonogram } from '../components/MStudiosMonogram';
import { ShareQrModal } from '../components/ShareQrModal';
import { Analytics } from './Analytics';
import { AppearanceSettings } from './AppearanceSettings';
import { LinkManagement } from './LinkManagement';
import { PortalSettings } from './PortalSettings';
import { PortfolioManagement } from './PortfolioManagement';
import { ProfileSettings } from './ProfileSettings';
import { PromotionsManagement } from './PromotionsManagement';
import { ReviewsManagement } from './ReviewsManagement';
import { ServicesManagement } from './ServicesManagement';
import { SocialMediaManagement } from './SocialMediaManagement';

type AdminTab =
  | 'overview'
  | 'appearance'
  | 'profile'
  | 'links'
  | 'services'
  | 'portfolio'
  | 'reviews'
  | 'socials'
  | 'promotions'
  | 'analytics'
  | 'inquiries'
  | 'settings'
  | 'preview';

export function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [isPublishedInDb, setIsPublishedInDb] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [inquiries, setInquiries] = useState<InquirySubmission[]>([]);
  const [confirmClearActivity, setConfirmClearActivity] = useState(false);
  const [clearingActivity, setClearingActivity] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoadingDraft(true);
    setErrorBanner('');
    try {
      const purgeFlagKey = 'ms_activity_cleared_20261225_v1';
      let needsInitialPurge = false;
      try {
        needsInitialPurge = Boolean(user) && localStorage.getItem(purgeFlagKey) !== '1';
      } catch {
        needsInitialPurge = false;
      }

      const [draftResult, analyticsData, inquiryRows] = await Promise.all([
        getDraftPortal(),
        needsInitialPurge
          ? clearAllAnalyticsEvents()
              .then(() => {
                try {
                  localStorage.setItem(purgeFlagKey, '1');
                } catch {
                  // Ignore storage unavailability
                }
                return createEmptyAnalyticsSummary();
              })
              .catch(() => fetchAnalyticsSummary().catch(() => null))
          : fetchAnalyticsSummary().catch(() => null),
        listInquiries().catch(() => []),
      ]);
      setDraft(draftResult.state);
      applyThemeToDocument(draftResult.state.appearance.themeId);
      setIsPublishedInDb(draftResult.isPublishedInDb);
      setAnalytics(analyticsData);
      setInquiries(inquiryRows);
      setDirty(false);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to load the M Studios dashboard.'
      );
    } finally {
      setLoadingDraft(false);
    }
  }, [user]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleClearRecentActivity = async () => {
    setClearingActivity(true);
    setErrorBanner('');
    try {
      await clearAllAnalyticsEvents();
      setAnalytics(createEmptyAnalyticsSummary());
      setConfirmClearActivity(false);
      setStatusBanner('All recent activity and analytics events have been cleared.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to clear recent activity.');
    } finally {
      setClearingActivity(false);
    }
  };

  const updateDraft = (next: PortalState) => {
    setDraft(next);
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSavingDraft(true);
    setStatusBanner('');
    setErrorBanner('');
    try {
      await saveDraftPortal(draft, user.uid);
      setDirty(false);
      setStatusBanner('Draft saved privately. Your public page has not changed yet.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleConfirmPublish = async () => {
    if (!user) return;
    setPublishing(true);
    setStatusBanner('');
    setErrorBanner('');
    try {
      await publishPortalChanges(draft, user.uid);
      setDirty(false);
      setIsPublishedInDb(true);
      setConfirmPublishOpen(false);
      setStatusBanner('Changes published live to the public M Studios Portal.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to publish changes.');
    } finally {
      setPublishing(false);
    }
  };

  const handleInquiryStatus = async (
    id: string,
    status: 'new' | 'reviewed' | 'archived'
  ) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status } : row))
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((row) => row.id !== id));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  };

  const publicUrl = `${window.location.origin}/`;
  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  const navItems: {
    id: AdminTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'appearance', label: 'Themes & Style', shortLabel: 'Themes', icon: <Palette className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'links', label: 'Links', shortLabel: 'Links', icon: <Link2 className="w-4 h-4" /> },
    { id: 'services', label: 'Services', shortLabel: 'Services', icon: <Camera className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio', shortLabel: 'Gallery', icon: <Images className="w-4 h-4" /> },
    { id: 'reviews', label: 'Client Reviews', shortLabel: 'Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'socials', label: 'Social Media', shortLabel: 'Socials', icon: <Globe className="w-4 h-4" /> },
    { id: 'promotions', label: 'Promotions', shortLabel: 'Promos', icon: <Gift className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'inquiries', label: newInquiryCount > 0 ? `Inquiries (${newInquiryCount})` : 'Inquiries', shortLabel: 'Inbox', icon: <Inbox className="w-4 h-4" /> },
    { id: 'settings', label: 'Portal Settings', shortLabel: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'preview', label: 'Live Preview', shortLabel: 'Preview', icon: <Eye className="w-4 h-4" /> },
  ];

  const shortcuts: { id: AdminTab; title: string; subtitle: string; icon: React.ReactNode }[] = [
    { id: 'profile', title: 'Edit Profile', subtitle: 'Logo, name & bio', icon: <User className="w-4 h-4" /> },
    { id: 'appearance', title: 'Color Themes', subtitle: '8 accessible palettes', icon: <Palette className="w-4 h-4" /> },
    { id: 'links', title: 'Portal Buttons', subtitle: `${draft.links.filter((l) => l.enabled).length} active links`, icon: <Link2 className="w-4 h-4" /> },
    {
      id: 'portfolio',
      title: 'Portfolio Gallery',
      subtitle: `${draft.portfolio.length} ${draft.portfolio.length === 1 ? 'work' : 'works'}`,
      icon: <Images className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-dvh ms-theme-canvas pb-24 lg:pb-10">
      {/* Top Action Bar */}
      <header
        className="sticky top-0 z-30 border-b border-[var(--theme-border)] backdrop-blur-xl pt-safe"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MStudiosMonogram className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className="font-brand-serif text-xl font-semibold text-[var(--theme-text)] truncate">
                M STUDIOS ADMIN
              </h1>
              <p className="text-[12px] text-[var(--theme-text-muted)] truncate">
                {dirty ? 'Unsaved draft edits' : isPublishedInDb ? 'Published' : 'Draft mode'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <GlassButton
              size="sm"
              variant="outline"
              onClick={() => setShareOpen(true)}
              className="hidden sm:inline-flex"
            >
              <QrCode className="w-4 h-4" />
              <span>Share</span>
            </GlassButton>

            <GlassButton
              size="sm"
              variant="secondary"
              onClick={handleSaveDraft}
              disabled={savingDraft || loadingDraft}
            >
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">
                {savingDraft ? 'Saving...' : 'Save Draft'}
              </span>
              <span className="sm:hidden">Draft</span>
            </GlassButton>

            <GlassButton
              size="sm"
              variant="primary"
              onClick={() => setConfirmPublishOpen(true)}
              disabled={publishing || loadingDraft}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Publish</span>
              <span className="sm:hidden">Publish</span>
            </GlassButton>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-[232px_1fr] xl:grid-cols-[232px_1fr_360px] gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block sticky top-24 space-y-1">
          {navItems
            .filter((n) => n.id !== 'preview')
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] rounded-2xl text-[14.5px] font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-text)] shadow-sm'
                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-accent-soft)]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}

          <div className="pt-4 mt-4 border-t border-[var(--theme-border)] space-y-1">
            <Link
              to="/"
              className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] rounded-2xl text-[14px] font-medium text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-accent-soft)]"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Home Page</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logoutUser();
                navigate('/');
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[44px] rounded-2xl text-[14px] font-medium text-[var(--theme-text-muted)] hover:text-red-700 hover:bg-red-50/70"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Center Editor Column */}
        <main className="min-w-0 space-y-5">
          {statusBanner && (
            <div className="p-4 rounded-2xl bg-[var(--theme-accent)] text-[var(--theme-accent-text)] text-[14px] flex items-center gap-2.5 shadow-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusBanner}</span>
            </div>
          )}

          {errorBanner && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-[14px] text-red-900">
              {errorBanner}
            </div>
          )}

          {loadingDraft ? (
            <GlassCard opacity={88} blur={18} radius={24} className="p-8 text-center text-[16px] text-[var(--theme-text-muted)]">
              Loading M Studios workspace...
            </GlassCard>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <GlassCard opacity={88} blur={16} radius={20} className="p-4">
                      <div className="text-[12px] uppercase tracking-wider text-[var(--theme-text-muted)]">
                        Portal Status
                      </div>
                      <div className="font-brand-serif text-2xl font-semibold text-[var(--theme-text)] mt-1">
                        {isPublishedInDb ? 'Live' : 'Draft'}
                      </div>
                    </GlassCard>

                    <GlassCard opacity={88} blur={16} radius={20} className="p-4">
                      <div className="text-[12px] uppercase tracking-wider text-[var(--theme-text-muted)]">
                        Page Views
                      </div>
                      <div className="font-brand-serif text-2xl font-semibold text-[var(--theme-text)] mt-1 tabular-nums">
                        {analytics?.totalViews ?? 0}
                      </div>
                    </GlassCard>

                    <GlassCard opacity={88} blur={16} radius={20} className="p-4">
                      <div className="text-[12px] uppercase tracking-wider text-[var(--theme-text-muted)]">
                        Link Clicks
                      </div>
                      <div className="font-brand-serif text-2xl font-semibold text-[var(--theme-text)] mt-1 tabular-nums">
                        {analytics?.totalClicks ?? 0}
                      </div>
                    </GlassCard>

                    <GlassCard opacity={88} blur={16} radius={20} className="p-4">
                      <div className="text-[12px] uppercase tracking-wider text-[var(--theme-text-muted)]">
                        New Inquiries
                      </div>
                      <div className="font-brand-serif text-2xl font-semibold text-[var(--theme-text)] mt-1 tabular-nums">
                        {newInquiryCount}
                      </div>
                    </GlassCard>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {shortcuts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className="text-left"
                      >
                        <GlassCard
                          opacity={88}
                          blur={16}
                          radius={20}
                          className="p-4 flex items-center gap-3.5 hover:border-[var(--theme-accent)] transition-colors"
                        >
                          <div className="w-11 h-11 rounded-xl bg-[var(--theme-accent-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text)] shrink-0">
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[15.5px] font-semibold text-[var(--theme-text)]">
                              {item.title}
                            </div>
                            <div className="text-[13px] text-[var(--theme-text-muted)] truncate">
                              {item.subtitle}
                            </div>
                          </div>
                        </GlassCard>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <GlassCard opacity={88} blur={16} radius={22} className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[16px] font-semibold text-[var(--theme-text)]">
                          Most Popular Links
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('analytics')}
                          className="text-[13px] font-semibold text-[var(--theme-gold)] hover:underline"
                        >
                          View stats
                        </button>
                      </div>
                      {analytics && analytics.clicksByLink.length > 0 ? (
                        <div className="divide-y divide-[var(--theme-border)]">
                          {analytics.clicksByLink.slice(0, 5).map((item) => (
                            <div
                              key={item.id}
                              className="py-2.5 flex items-center justify-between gap-2 text-[14px]"
                            >
                              <span className="text-[var(--theme-text)] font-medium truncate">
                                {item.label}
                              </span>
                              <span className="text-[var(--theme-text-muted)] font-semibold tabular-nums">
                                {item.count}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[14px] text-[var(--theme-text-muted)]">
                          No link clicks recorded yet.
                        </p>
                      )}
                    </GlassCard>

                    <GlassCard opacity={88} blur={16} radius={22} className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[16px] font-semibold text-[var(--theme-text)]">
                          Recent Activity
                        </h3>
                        {analytics && analytics.recentEvents.length > 0 && (
                          confirmClearActivity ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={handleClearRecentActivity}
                                disabled={clearingActivity}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[12px] font-medium hover:bg-red-700 disabled:opacity-60"
                              >
                                {clearingActivity ? 'Clearing...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmClearActivity(false)}
                                disabled={clearingActivity}
                                className="px-2 py-1 rounded-lg text-[12px] font-medium text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmClearActivity(true)}
                              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-red-700 hover:underline"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Clear all</span>
                            </button>
                          )
                        )}
                      </div>
                      {analytics && analytics.recentEvents.length > 0 ? (
                        <div className="divide-y divide-[var(--theme-border)]">
                          {analytics.recentEvents.slice(0, 5).map((evt, idx) => (
                            <div
                              key={evt.id || `${evt.type}-${idx}`}
                              className="py-2.5 flex items-center justify-between gap-2 text-[14px]"
                            >
                              <span className="text-[var(--theme-text)] truncate">
                                {evt.type.replace('_', ' ')}
                                {evt.targetLabel ? ` · ${evt.targetLabel}` : ''}
                              </span>
                              <span className="text-[12.5px] text-[var(--theme-text-muted)] tabular-nums shrink-0">
                                {evt.dateKey}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[14px] text-[var(--theme-text-muted)]">
                          No visitor activity recorded yet.
                        </p>
                      )}
                    </GlassCard>
                  </div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <AppearanceSettings
                  appearance={draft.appearance}
                  onChange={(appearance) => updateDraft({ ...draft, appearance })}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileSettings draft={draft} onChange={updateDraft} />
              )}

              {activeTab === 'links' && (
                <LinkManagement
                  links={draft.links}
                  appearance={draft.appearance}
                  onChange={(links) => updateDraft({ ...draft, links })}
                />
              )}

              {activeTab === 'services' && (
                <ServicesManagement
                  services={draft.services}
                  onChange={(services) => updateDraft({ ...draft, services })}
                />
              )}

              {activeTab === 'portfolio' && (
                <PortfolioManagement
                  items={draft.portfolio}
                  onChange={(portfolio) => updateDraft({ ...draft, portfolio })}
                />
              )}

              {activeTab === 'reviews' && (
                <ReviewsManagement
                  items={draft.reviews || []}
                  onChange={(reviews) => updateDraft({ ...draft, reviews })}
                />
              )}

              {activeTab === 'socials' && (
                <SocialMediaManagement
                  socials={draft.socials}
                  onChange={(socials) => updateDraft({ ...draft, socials })}
                />
              )}

              {activeTab === 'promotions' && (
                <PromotionsManagement
                  promotions={draft.promotions}
                  onChange={(promotions) => updateDraft({ ...draft, promotions })}
                />
              )}

              {activeTab === 'analytics' && <Analytics />}

              {activeTab === 'inquiries' && (
                <GlassCard opacity={88} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)]">
                      Booking &amp; Contact Inquiries
                    </h2>
                    <p className="text-[14px] text-[var(--theme-text-muted)]">
                      Messages sent through your public M Studios Portal
                    </p>
                  </div>

                  {inquiries.length === 0 ? (
                    <p className="text-[15px] text-[var(--theme-text-muted)] py-6 text-center">
                      No inquiries received yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="p-4 rounded-2xl bg-[var(--theme-bg)] border border-[var(--theme-border)] space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[16px] font-semibold text-[var(--theme-text)]">
                                {inq.name}
                              </div>
                              <div className="text-[13px] text-[var(--theme-text-muted)] break-all">
                                {inq.email}
                                {inq.serviceType ? ` · ${inq.serviceType}` : ''}
                                {inq.preferredDate ? ` · ${inq.preferredDate}` : ''}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                value={inq.status}
                                onChange={(e) => {
                                  if (inq.id) {
                                    void handleInquiryStatus(
                                      inq.id,
                                      e.target.value as 'new' | 'reviewed' | 'archived'
                                    );
                                  }
                                }}
                                className="px-3 py-1.5 min-h-[40px] rounded-xl border text-[13px]"
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                aria-label="Delete inquiry"
                                onClick={() => {
                                  if (inq.id) void handleDeleteInquiry(inq.id);
                                }}
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[14.5px] text-[var(--theme-text)] leading-relaxed whitespace-pre-wrap">
                            {inq.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              )}

              {activeTab === 'settings' && (
                <PortalSettings
                  publicUrl={publicUrl}
                  businessName={draft.brandTitle || 'M Studios'}
                />
              )}

              {activeTab === 'preview' && (
                <div className="py-2">
                  <MobilePreview draft={draft} />
                </div>
              )}
            </>
          )}
        </main>

        {/* Desktop Live Preview Column */}
        <aside className="hidden xl:block sticky top-24">
          <MobilePreview draft={draft} />
        </aside>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Admin Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--theme-border)] backdrop-blur-xl pb-safe"
        style={{ backgroundColor: 'var(--theme-surface-strong)' }}
      >
        <div className="flex items-center overflow-x-auto h-16 px-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-w-[64px] shrink-0 flex flex-col items-center justify-center gap-1 h-full text-[10.5px] font-medium transition-colors px-1.5 ${
                activeTab === item.id
                  ? 'text-[var(--theme-text)] font-semibold'
                  : 'text-[var(--theme-text-muted)]'
              }`}
            >
              {item.icon}
              <span>{item.shortLabel}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Publish Confirmation Dialog */}
      {confirmPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4"
          style={{ backgroundColor: 'var(--theme-scrim)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Publish Portal Changes"
          onClick={() => setConfirmPublishOpen(false)}
        >
          <GlassCard
            opacity={96}
            blur={24}
            radius={26}
            className="max-w-md w-full p-6 space-y-4"
            style={{ backgroundColor: 'var(--theme-surface-strong)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-brand-serif text-[26px] font-semibold text-[var(--theme-text)]">
              Publish Changes Live?
            </h2>
            <p className="text-[15px] text-[var(--theme-text-muted)] leading-relaxed">
              Publishing updates the public <strong>{draft.businessName || 'M STUDIOS PORTAL'}</strong> immediately for all guests.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <GlassButton variant="outline" onClick={() => setConfirmPublishOpen(false)}>
                Cancel
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={handleConfirmPublish}
                disabled={publishing}
              >
                {publishing ? 'Publishing...' : 'Confirm & Publish'}
              </GlassButton>
            </div>
          </GlassCard>
        </div>
      )}

      <ShareQrModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        publicUrl={publicUrl}
        businessName={draft.brandTitle || 'M Studios'}
      />
    </div>
  );
}
