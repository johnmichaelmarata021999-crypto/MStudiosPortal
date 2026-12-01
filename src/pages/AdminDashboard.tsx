import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  ExternalLink,
  Film,
  Heart,
  Image as ImageIcon,
  Link2,
  LogOut,
  Palette,
  Plus,
  QrCode,
  Save,
  Send,
  Trash2,
  Type,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchAnalyticsSummary } from '../services/analyticsService';
import { logoutUser } from '../services/authService';
import {
  getDraftPortal,
  publishPortalChanges,
  saveDraftPortal,
} from '../services/portalService';
import { uploadStudioImage } from '../services/uploadService';
import {
  createClientWeddingPortal,
  deleteClientWeddingPortal,
  getWeddingPortalDraft,
  listAllWeddingPortalsAdmin,
  publishWeddingPortal,
  saveWeddingPortalDraft,
} from '../services/weddingPortalService';
import {
  AnalyticsSummary,
  PortalState,
  WeddingPortal,
} from '../types/portal';
import {
  DEFAULT_WEDDING_PORTAL_SLUG,
  INITIAL_ARELLANO_CABALLAR_PORTAL,
  INITIAL_PORTAL_STATE,
} from '../utils/defaults';
import { normalizeSlug } from '../utils/urlSafety';
import { GlassButton } from '../components/GlassButton';
import { GlassCard } from '../components/GlassCard';
import { triggerBootloaderReplay } from '../components/MStudiosBootloader';
import { MStudiosMonogram } from '../components/MStudiosMonogram';
import { ShareQrModal } from '../components/ShareQrModal';
import { WeddingMobilePreview } from '../components/WeddingMobilePreview';
import { Analytics } from './Analytics';
import { WeddingDesignManagement } from './WeddingDesignManagement';
import { WeddingLinkManagement } from './WeddingLinkManagement';
import { WeddingPhotosManagement } from './WeddingPhotosManagement';
import {
  WelcomeBootloaderManagement,
  WelcomeScreenPreview,
} from './WelcomeBootloaderManagement';

type AdminTab =
  | 'links'
  | 'photos'
  | 'design'
  | 'profile'
  | 'welcome'
  | 'clients'
  | 'analytics'
  | 'preview';

export function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('links');
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_WEDDING_PORTAL_SLUG);
  const [clients, setClients] = useState<WeddingPortal[]>([INITIAL_ARELLANO_CABALLAR_PORTAL]);
  const [draft, setDraft] = useState<WeddingPortal>(INITIAL_ARELLANO_CABALLAR_PORTAL);
  const [welcomeDraft, setWelcomeDraft] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [loadingDraft, setLoadingDraft] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadingMonogram, setUploadingMonogram] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  // Create new client portal form state
  const [newCoupleName, setNewCoupleName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newMonogram, setNewMonogram] = useState('');
  const [creatingClient, setCreatingClient] = useState(false);

  const loadClientsAndPortal = useCallback(
    async (slugToLoad: string) => {
      setLoadingDraft(true);
      setErrorBanner('');
      try {
        const [allClients, draftResult, welcomeResult, analyticsData] = await Promise.all([
          listAllWeddingPortalsAdmin(),
          getWeddingPortalDraft(slugToLoad),
          getDraftPortal(),
          fetchAnalyticsSummary().catch(() => null),
        ]);
        setClients(allClients);
        setDraft(draftResult.portal);
        setWelcomeDraft(welcomeResult.state);
        setAnalytics(analyticsData);
        setDirty(false);
      } catch (err) {
        setErrorBanner(
          err instanceof Error ? err.message : 'Unable to load wedding portal workspace.'
        );
      } finally {
        setLoadingDraft(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadClientsAndPortal(activeSlug);
  }, [activeSlug, loadClientsAndPortal]);

  const updateDraft = (next: WeddingPortal) => {
    setDraft(next);
    setDirty(true);
  };

  const updateWelcomeDraft = (next: PortalState) => {
    setWelcomeDraft(next);
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSavingDraft(true);
    setStatusBanner('');
    setErrorBanner('');
    try {
      await Promise.all([
        saveWeddingPortalDraft(draft, user.uid),
        saveDraftPortal(welcomeDraft, user.uid),
      ]);
      setDirty(false);
      setStatusBanner(`Draft saved privately for ${draft.coupleName} and Welcome Screen.`);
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
      await Promise.all([
        publishWeddingPortal(draft, user.uid),
        publishPortalChanges(welcomeDraft, user.uid),
      ]);
      setDirty(false);
      setConfirmPublishOpen(false);
      setStatusBanner(`Published live! Welcome screen & /wedding/${draft.slug} are updated.`);
      const updatedList = await listAllWeddingPortalsAdmin();
      setClients(updatedList);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to publish portal.');
    } finally {
      setPublishing(false);
    }
  };

  const handleMonogramUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMonogram(true);
    setErrorBanner('');
    try {
      const url = await uploadStudioImage(file, 'portal');
      updateDraft({ ...draft, monogramImageUrl: url });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Monogram upload failed.');
    } finally {
      setUploadingMonogram(false);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCoupleName.trim()) return;
    setCreatingClient(true);
    setErrorBanner('');
    setStatusBanner('');
    try {
      const targetSlug = normalizeSlug(newSlug || newCoupleName);
      const created = await createClientWeddingPortal(
        {
          slug: targetSlug,
          coupleName: newCoupleName,
          weddingDate: newDate || '12.03.26',
          monogramText: newMonogram || newCoupleName.slice(0, 1).toUpperCase(),
        },
        user.uid
      );
      setNewCoupleName('');
      setNewSlug('');
      setNewDate('');
      setNewMonogram('');
      setActiveSlug(created.slug);
      setActiveTab('links');
      setStatusBanner(`Created client portal /wedding/${created.slug}.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to create client portal.');
    } finally {
      setCreatingClient(false);
    }
  };

  const handleDeleteClient = async (slugToDelete: string) => {
    if (slugToDelete === DEFAULT_WEDDING_PORTAL_SLUG) return;
    try {
      await deleteClientWeddingPortal(slugToDelete);
      if (activeSlug === slugToDelete) {
        setActiveSlug(DEFAULT_WEDDING_PORTAL_SLUG);
      } else {
        const refreshed = await listAllWeddingPortalsAdmin();
        setClients(refreshed);
      }
      setStatusBanner(`Deleted client portal /wedding/${slugToDelete}.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to delete client portal.');
    }
  };

  const publicUrl = `${window.location.origin}/wedding/${draft.slug}`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const navItems: { id: AdminTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'links', label: 'Links', shortLabel: 'Links', icon: <Link2 className="w-4 h-4" /> },
    { id: 'photos', label: 'Photos', shortLabel: 'Photos', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'design', label: 'Design', shortLabel: 'Design', icon: <Palette className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile & Text', shortLabel: 'Profile', icon: <Type className="w-4 h-4" /> },
    { id: 'welcome', label: 'Welcome & Video', shortLabel: 'Welcome', icon: <Film className="w-4 h-4" /> },
    { id: 'clients', label: 'Clients', shortLabel: 'Clients', icon: <Users className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'preview', label: 'Preview', shortLabel: 'Preview', icon: <Eye className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-dvh ms-ambient-canvas pb-24 lg:pb-10">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-30 bg-white/82 backdrop-blur-xl border-b border-black/10 pt-safe">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MStudiosMonogram className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className="font-brand-serif text-lg sm:text-xl font-semibold text-[#09090B] truncate">
                M STUDIOS PORTAL
              </h1>
              <p className="text-[11px] text-[#52525B] truncate">
                {draft.coupleName} · {dirty ? 'Unsaved draft edits' : 'Synced'}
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
              <QrCode className="w-3.5 h-3.5" />
              <span>Share</span>
            </GlassButton>

            <GlassButton
              size="sm"
              variant="secondary"
              onClick={handleSaveDraft}
              disabled={savingDraft || loadingDraft}
            >
              <Save className="w-3.5 h-3.5" />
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
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Publish Live</span>
              <span className="sm:hidden">Publish</span>
            </GlassButton>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_360px] gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block sticky top-24 space-y-2">
          <div className="p-3 rounded-2xl bg-white/75 border border-black/10 space-y-1.5 mb-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#52525B]">
              Active Client Portal
            </label>
            <select
              value={activeSlug}
              onChange={(e) => setActiveSlug(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-white border border-black/15 text-xs font-medium text-[#09090B]"
            >
              {clients.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.coupleName}
                </option>
              ))}
            </select>
          </div>

          {navItems
            .filter((n) => n.id !== 'preview')
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-[#09090B] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#09090B] hover:bg-white/70'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

          <div className="pt-4 mt-4 border-t border-black/10 space-y-1.5">
            <Link
              to={`/wedding/${draft.slug}`}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-white/70"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Client Portal</span>
            </Link>
            <Link
              to="/"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-white/70"
            >
              <Heart className="w-4 h-4" />
              <span>Welcome Screen</span>
            </Link>
            <button
              type="button"
              onClick={triggerBootloaderReplay}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-white/70"
            >
              <Film className="w-4 h-4" />
              <span>Replay Bootloader</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await logoutUser();
                navigate('/');
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-medium text-[#52525B] hover:text-red-800 hover:bg-red-50/60"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Admin</span>
            </button>
          </div>
        </aside>

        {/* Center Editor Column */}
        <main className="min-w-0 space-y-5">
          {/* Mobile Client Selector + Tab Strip */}
          <div className="lg:hidden space-y-2.5">
            <select
              value={activeSlug}
              onChange={(e) => setActiveSlug(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border border-black/15 text-xs font-semibold text-[#09090B]"
            >
              {clients.map((c) => (
                <option key={c.slug} value={c.slug}>
                  Client: {c.coupleName} (/wedding/{c.slug})
                </option>
              ))}
            </select>
          </div>

          {statusBanner && (
            <div className="p-3.5 rounded-2xl bg-zinc-900/92 border border-white/15 text-xs text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusBanner}</span>
            </div>
          )}

          {errorBanner && (
            <div className="p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-red-800">
              {errorBanner}
            </div>
          )}

          {/* Client Quick URL Summary */}
          <GlassCard opacity={84} blur={18} radius={24} className="p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-[0.18em] text-[#52525B]">
                  Public Wedding URL
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#09090B] truncate mt-0.5">
                  {publicUrl}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <GlassButton size="sm" variant="secondary" onClick={handleCopyUrl}>
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                </GlassButton>
                <GlassButton size="sm" variant="secondary" onClick={() => setShareOpen(true)}>
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR</span>
                </GlassButton>
                <Link to={`/wedding/${draft.slug}`}>
                  <GlassButton size="sm" variant="primary">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Live</span>
                  </GlassButton>
                </Link>
              </div>
            </div>
          </GlassCard>

          {loadingDraft ? (
            <GlassCard className="p-8 text-center text-sm text-[#52525B]">
              Loading client wedding portal...
            </GlassCard>
          ) : (
            <>
              {activeTab === 'links' && (
                <WeddingLinkManagement
                  links={draft.links}
                  onChange={(links) => updateDraft({ ...draft, links })}
                />
              )}

              {activeTab === 'photos' && (
                <WeddingPhotosManagement
                  portal={draft}
                  onChange={updateDraft}
                />
              )}

              {activeTab === 'design' && (
                <WeddingDesignManagement
                  portal={draft}
                  onChange={updateDraft}
                />
              )}

              {activeTab === 'welcome' && (
                <WelcomeBootloaderManagement
                  portalState={welcomeDraft}
                  onChange={updateWelcomeDraft}
                />
              )}

              {activeTab === 'profile' && (
                <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-5">
                  <div>
                    <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
                      Couple Profile &amp; Wording
                    </h2>
                    <p className="text-xs text-[#52525B]">
                      Edit the couple display name, wedding date, monogram initials, welcome note, and footer
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Couple Display Name
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={draft.coupleName}
                        onChange={(e) =>
                          updateDraft({ ...draft, coupleName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Wedding Date
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={draft.weddingDate}
                        onChange={(e) =>
                          updateDraft({ ...draft, weddingDate: e.target.value })
                        }
                        placeholder="12.03.26"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Monogram Initials
                      </label>
                      <input
                        type="text"
                        maxLength={16}
                        value={draft.monogramText}
                        onChange={(e) =>
                          updateDraft({ ...draft, monogramText: e.target.value })
                        }
                        placeholder="A & C"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Custom Monogram / Crest Image (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={120000}
                          value={draft.monogramImageUrl}
                          onChange={(e) =>
                            updateDraft({ ...draft, monogramImageUrl: e.target.value })
                          }
                          placeholder="Leave blank for champagne-gold serif crest"
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                        />
                        <label className="ms-glass-button px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingMonogram ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleMonogramUpload}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Welcome Message
                      </label>
                      <textarea
                        rows={3}
                        maxLength={600}
                        value={draft.welcomeMessage}
                        onChange={(e) =>
                          updateDraft({ ...draft, welcomeMessage: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B] resize-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#09090B] mb-1">
                        Footer Attribution
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={draft.footerText}
                        onChange={(e) =>
                          updateDraft({ ...draft, footerText: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                      />
                    </div>
                  </div>
                </GlassCard>
              )}

              {activeTab === 'clients' && (
                <div className="space-y-5">
                  <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6 space-y-4">
                    <div>
                      <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
                        Client Wedding Portals
                      </h2>
                      <p className="text-xs text-[#52525B]">
                        Create dedicated portals for multiple wedding couples under /wedding/&#123;slug&#125;
                      </p>
                    </div>

                    <div className="divide-y divide-black/10">
                      {clients.map((client) => (
                        <div
                          key={client.slug}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#09090B] truncate">
                              {client.coupleName}
                            </div>
                            <div className="text-xs text-[#52525B]">
                              /wedding/{client.slug} · {client.weddingDate} ·{' '}
                              {client.links.length} links
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <GlassButton
                              size="sm"
                              variant={activeSlug === client.slug ? 'primary' : 'secondary'}
                              onClick={() => {
                                setActiveSlug(client.slug);
                                setActiveTab('links');
                              }}
                            >
                              {activeSlug === client.slug ? 'Editing' : 'Manage'}
                            </GlassButton>
                            {client.slug !== DEFAULT_WEDDING_PORTAL_SLUG && (
                              <button
                                type="button"
                                aria-label={`Delete ${client.coupleName}`}
                                onClick={() => handleDeleteClient(client.slug)}
                                className="p-2 rounded-xl text-red-700 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  <GlassCard opacity={84} blur={18} radius={24} className="p-5 sm:p-6">
                    <h3 className="font-brand-serif text-xl font-semibold text-[#09090B] mb-3">
                      Create New Client Portal
                    </h3>
                    <form onSubmit={handleCreateClient} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#09090B] mb-1">
                          Couple Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={newCoupleName}
                          onChange={(e) => {
                            setNewCoupleName(e.target.value);
                            if (!newSlug) {
                              setNewSlug(
                                e.target.value
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, '-')
                                  .replace(/^-+|-+$/g, '')
                              );
                            }
                          }}
                          placeholder="e.g., Mr. and Mrs. Santos Reyes"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#09090B] mb-1">
                          Portal URL Slug
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={64}
                          value={newSlug}
                          onChange={(e) =>
                            setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                          }
                          placeholder="santos-reyes"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[#09090B] mb-1">
                            Wedding Date
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            placeholder="12.18.26"
                            className="w-full px-3 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#09090B] mb-1">
                            Monogram
                          </label>
                          <input
                            type="text"
                            maxLength={16}
                            value={newMonogram}
                            onChange={(e) => setNewMonogram(e.target.value)}
                            placeholder="S & R"
                            className="w-full px-3 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#09090B]"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2 pt-1">
                        <GlassButton
                          type="submit"
                          variant="primary"
                          disabled={creatingClient}
                        >
                          <Plus className="w-4 h-4" />
                          <span>{creatingClient ? 'Creating...' : 'Create Client Portal'}</span>
                        </GlassButton>
                      </div>
                    </form>
                  </GlassCard>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <GlassCard opacity={84} blur={16} radius={20} className="p-4">
                      <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
                        Total Visits
                      </div>
                      <div className="font-brand-serif text-3xl font-semibold text-[#09090B] mt-1 tabular-nums">
                        {analytics?.totalViews ?? 0}
                      </div>
                    </GlassCard>
                    <GlassCard opacity={84} blur={16} radius={20} className="p-4">
                      <div className="text-[11px] uppercase tracking-wider text-[#52525B]">
                        Link Opens
                      </div>
                      <div className="font-brand-serif text-3xl font-semibold text-[#09090B] mt-1 tabular-nums">
                        {analytics?.totalClicks ?? 0}
                      </div>
                    </GlassCard>
                  </div>
                  <Analytics />
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="py-2 space-y-6">
                  <WelcomeScreenPreview
                    portalState={welcomeDraft}
                    onReplayBootloader={triggerBootloaderReplay}
                  />
                  <WeddingMobilePreview portal={draft} />
                </div>
              )}
            </>
          )}
        </main>

        {/* Desktop Live Preview Column */}
        <aside className="hidden xl:block sticky top-24">
          {activeTab === 'welcome' ? (
            <WelcomeScreenPreview
              portalState={welcomeDraft}
              onReplayBootloader={triggerBootloaderReplay}
            />
          ) : (
            <WeddingMobilePreview portal={draft} />
          )}
        </aside>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Admin Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-xl border-t border-black/10 pb-safe"
      >
        <div className="flex items-center overflow-x-auto h-14 px-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex-1 min-w-[54px] flex flex-col items-center justify-center gap-0.5 h-full text-[9.5px] font-medium transition-colors ${
                activeTab === item.id ? 'text-[#09090B] font-semibold' : 'text-[#52525B]'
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Publish Wedding Portal"
          onClick={() => setConfirmPublishOpen(false)}
        >
          <GlassCard
            opacity={95}
            blur={24}
            radius={26}
            className="max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-brand-serif text-2xl font-semibold text-[#09090B]">
              Publish Wedding Portal Live?
            </h2>
            <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
              Publishing will update <strong>{draft.coupleName}</strong> at{' '}
              <code>/wedding/{draft.slug}</code> for all wedding guests immediately.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <GlassButton
                variant="outline"
                onClick={() => setConfirmPublishOpen(false)}
              >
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
        businessName={draft.coupleName}
      />
    </div>
  );
}
