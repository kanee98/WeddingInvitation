import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Database,
  ExternalLink,
  Eye,
  FolderKanban,
  LayoutDashboard,
  Lock,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { THEME_PALETTES } from '../config/presets';
import type { CloudRemoteState } from '../hooks/useEventConfig';
import type { EventConfig, EventType, ThemeId } from '../types/event';
import {
  SUPABASE_SETUP_SQL,
  buildClientPortalUrl,
  buildInvitationLiveUrl,
  deleteLiveInvitation,
  listLiveInvitations,
  loadSavedPasscode,
  normalizeEventSlug,
  savePasscode,
  type InvitationSummary,
} from '../utils/supabaseClient';
import { CustomizerDrawer } from './CustomizerDrawer';
import { DetailsSection } from './DetailsSection';
import { EnvelopeIntro } from './EnvelopeIntro';
import { Footer } from './Footer';
import { GallerySection } from './GallerySection';
import { HeroSection } from './HeroSection';
import { LiveDashboardTab } from './LiveDashboardTab';
import { RsvpSection } from './RsvpSection';
import { ScheduleSection } from './ScheduleSection';
import { StorySection } from './StorySection';
import { VenueSection } from './VenueSection';

interface SuperAdminDashboardProps {
  config: EventConfig;
  slug: string;
  remoteState: CloudRemoteState;
  onSwitchSlug: (slug: string) => Promise<void>;
  onCloudSaved: (savedConfig: EventConfig, savedSlug: string, updatedAt?: string) => void;
  onDiscardDraft: () => Promise<void>;
  guestName: string;
  onGuestNameChange: (name: string) => void;
  onUpdateConfig: (updater: (prev: EventConfig) => EventConfig) => void;
  onSwitchPreset: (type: EventType) => void;
  onSetTheme: (themeId: ThemeId) => void;
  onReset: () => void;
  onExitStudio: () => void;
}

type AdminSection = 'overview' | 'clients' | 'designer' | 'analytics' | 'setup';

export function SuperAdminDashboard({
  config,
  slug,
  remoteState,
  onSwitchSlug,
  onCloudSaved,
  onDiscardDraft,
  guestName,
  onGuestNameChange,
  onUpdateConfig,
  onSwitchPreset,
  onSetTheme,
  onReset,
  onExitStudio,
}: SuperAdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('designer');
  const [passcode, setPasscode] = useState<string>(loadSavedPasscode);
  const [clients, setClients] = useState<InvitationSummary[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [newSlugInput, setNewSlugInput] = useState('');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('mobile');
  const [replayIntroKey, setReplayIntroKey] = useState(0);
  const [showIntroPreview, setShowIntroPreview] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const markCopied = (id: string) => {
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handlePasscodeChange = (next: string) => {
    setPasscode(next);
    savePasscode(next);
  };

  const loadClients = useCallback(async () => {
    setLoadingClients(true);
    const res = await listLiveInvitations(passcode);
    if (res.configured) {
      setClients(res.invitations);
    }
    setLoadingClients(false);
  }, [passcode]);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  const handleCreateOrOpenClient = async () => {
    const clean = normalizeEventSlug(newSlugInput);
    if (!clean) return;
    await onSwitchSlug(clean);
    setNewSlugInput('');
    setSection('designer');
  };

  const handleDeleteClient = async (targetSlug: string) => {
    if (!passcode.trim() || targetSlug === 'main') return;
    try {
      await deleteLiveInvitation(targetSlug, passcode);
      if (slug === targetSlug) {
        await onSwitchSlug('main');
      }
      await loadClients();
    } catch {
      // Ignore if unauthorized
    }
  };

  const navItems: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'clients', label: `Clients (${clients.length})`, icon: FolderKanban },
    { id: 'designer', label: 'Design Studio', icon: Palette },
    { id: 'analytics', label: 'RSVPs & Opens', icon: BarChart3 },
    { id: 'setup', label: 'Cloud & SQL Setup', icon: Database },
  ];

  const activeTheme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#f6f5f2] text-[#191613]">
      {/* ==================== LEFT SAAS AGENCY SIDEBAR ==================== */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#151210] text-[#f5efe6] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#d4b07a]" />
              <span className="font-semibold tracking-wide text-sm">Super Admin</span>
            </div>
            <p className="text-[10px] text-white/55 mt-0.5 truncate">
              Active Event: <code className="text-[#ebd4b0]">{slug}</code>
            </p>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
              remoteState.status === 'live'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/20 text-amber-200'
            }`}
          >
            {remoteState.status === 'live' ? 'Live' : 'Local'}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#c9a46c] text-[#151210] font-semibold shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Admin Passcode + Exit */}
        <div className="p-3.5 border-t border-white/10 space-y-2.5 bg-black/20">
          <div>
            <label className="block text-[9px] font-semibold uppercase tracking-widest text-white/50 mb-1">
              Admin Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => handlePasscodeChange(e.target.value)}
              placeholder="STUDIO_PASSCODE"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-[#c9a46c] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <a
              href={buildInvitationLiveUrl(slug)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-[11px] text-white/85 hover:bg-white/15"
            >
              <ExternalLink className="h-3 w-3 text-[#c9a46c]" /> Live
            </a>
            <button
              type="button"
              onClick={onExitStudio}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-[11px] text-white/85 hover:bg-white/15 cursor-pointer"
            >
              <Eye className="h-3 w-3" /> Guest View
            </button>
          </div>
        </div>
      </aside>

      {/* ==================== RIGHT WORKSPACE AREA ==================== */}
      <main className="flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-hidden">
        {/* Top Context Header */}
        <header className="h-14 shrink-0 bg-white border-b border-black/10 px-5 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-3">
            <h1 className="text-sm font-semibold text-stone-900 truncate">
              {section === 'overview' && 'Agency Command Overview'}
              {section === 'clients' && 'Client Invitations & Access Manager'}
              {section === 'designer' &&
                `Design Studio — ${config.hero.primaryName}${
                  config.hero.secondaryName ? ` & ${config.hero.secondaryName}` : ''
                }`}
              {section === 'analytics' && `Live RSVPs & Open Tracking (${slug})`}
              {section === 'setup' && 'Supabase & Vercel Configuration'}
            </h1>
            <span className="hidden md:inline-flex items-center rounded-full bg-stone-100 border border-stone-200 px-2.5 py-0.5 text-[10px] font-medium text-stone-700">
              {activeTheme.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildClientPortalUrl(slug)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-400"
            >
              <Lock className="h-3 w-3 text-amber-700" />
              <span className="hidden sm:inline">Client Portal</span>
            </a>
            <button
              type="button"
              onClick={() => setSection('designer')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#151210] px-3 py-1.5 text-xs font-semibold text-[#f5efe6] hover:bg-amber-800 cursor-pointer"
            >
              <Palette className="h-3 w-3" />
              <span className="hidden sm:inline">Edit &amp; Publish</span>
            </button>
          </div>
        </header>

        {/* Section Views */}
        {section === 'designer' ? (
          /* ==================== SPLIT-PANE STUDIO + LIVE PREVIEW ==================== */
          <div className="flex-1 min-h-0 flex flex-col xl:flex-row overflow-hidden">
            {/* Left Editor Column */}
            <div className="w-full xl:w-[500px] 2xl:w-[540px] shrink-0 h-full overflow-hidden border-r border-black/10 bg-[var(--color-surface)]">
              <CustomizerDrawer
                isOpen
                embedded
                onClose={() => setSection('overview')}
                config={config}
                eventSlug={slug}
                remoteState={remoteState}
                onSwitchSlug={onSwitchSlug}
                onCloudSaved={(savedCfg, savedSlug, updatedAt) => {
                  onCloudSaved(savedCfg, savedSlug, updatedAt);
                  void loadClients();
                }}
                onDiscardDraft={onDiscardDraft}
                guestName={guestName}
                onGuestNameChange={onGuestNameChange}
                onUpdateConfig={onUpdateConfig}
                onSwitchPreset={onSwitchPreset}
                onSetTheme={onSetTheme}
                onReset={onReset}
              />
            </div>

            {/* Right Interactive Live Preview Canvas */}
            <div className="hidden lg:flex flex-1 flex-col min-w-0 bg-stone-200/75 overflow-hidden">
              {/* Preview Toolbar */}
              <div className="h-11 shrink-0 bg-stone-100 border-b border-stone-200 px-4 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      previewViewport === 'mobile'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Mobile (390px)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      previewViewport === 'desktop'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" /> Desktop Full
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReplayIntroKey((k) => k + 1);
                      setShowIntroPreview((s) => !s);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />{' '}
                    {showIntroPreview ? 'Hide Opening Reveal' : 'Test Opening Reveal'}
                  </button>
                  <a
                    href={buildInvitationLiveUrl(slug)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 hover:underline"
                  >
                    Open Tab <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Scrollable Live Canvas */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
                <div
                  className={`relative bg-[var(--color-bg)] paper-grain text-[var(--color-ink)] shadow-2xl border border-black/15 overflow-y-auto overflow-x-hidden transition-all duration-300 ${
                    previewViewport === 'mobile'
                      ? 'w-[390px] rounded-[2.2rem] border-4 border-stone-800'
                      : 'w-full rounded-xl'
                  }`}
                >
                  {showIntroPreview && config.envelope.enabled && (
                    <EnvelopeIntro
                      key={replayIntroKey}
                      config={config}
                      guestName={guestName}
                      isOpen={false}
                      contained
                      onOpen={() => setShowIntroPreview(false)}
                    />
                  )}
                  <HeroSection config={config} guestName={guestName} />
                  <StorySection config={config} />
                  <ScheduleSection config={config} />
                  <VenueSection config={config} />
                  <GallerySection config={config} />
                  <DetailsSection config={config} />
                  <RsvpSection config={config} guestName={guestName} slug={slug} />
                  <Footer
                    config={config}
                    onReplayEnvelope={() => setShowIntroPreview(true)}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== SCROLLABLE AGENCY VIEWS ==================== */
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
            {section === 'overview' && (
              <div className="max-w-5xl space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Published Client Invitations
                    </div>
                    <div className="mt-2 text-3xl font-semibold text-stone-900">
                      {clients.length}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Multi-tenant slugs synced on Supabase
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Design Templates Available
                    </div>
                    <div className="mt-2 text-3xl font-semibold text-stone-900">
                      {Object.keys(THEME_PALETTES).length}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Including Lotus Mandala, Beeralu, Muhurtham &amp; Velvet suites
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Currently Editing
                    </div>
                    <div className="mt-2 text-lg font-semibold text-stone-900 truncate">
                      {config.hero.primaryName}
                      {config.hero.secondaryName ? ` & ${config.hero.secondaryName}` : ''}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Slug: <code>{slug}</code> • {activeTheme.name}
                    </p>
                  </div>
                </div>

                {/* Quick Create New Client Event */}
                <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs space-y-4">
                  <h2 className="text-sm font-semibold text-stone-900">
                    Create or Switch Client Invitation
                  </h2>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={newSlugInput}
                      onChange={(e) => setNewSlugInput(e.target.value)}
                      placeholder="Enter new client slug (e.g. ananya-karthik)"
                      className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCreateOrOpenClient()}
                      disabled={!newSlugInput.trim()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#151210] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-amber-800 disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Create &amp; Customize
                    </button>
                  </div>
                </div>
              </div>
            )}

            {section === 'clients' && (
              <div className="max-w-5xl space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      All Client Invitations
                    </h2>
                    <p className="text-xs text-stone-500">
                      Manage designs, Client Portal PINs, and enabled client dashboard tools.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadClients()}
                    disabled={loadingClients}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium hover:bg-stone-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingClients ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {clients.map((item) => {
                    const isCurrent = item.slug === slug;
                    return (
                      <div
                        key={item.slug}
                        className={`rounded-2xl bg-white border p-5 space-y-3 shadow-xs ${
                          isCurrent ? 'border-amber-600 ring-1 ring-amber-500/30' : 'border-stone-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-stone-900 truncate">
                              {item.title || item.slug}
                            </h3>
                            <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-2 flex-wrap">
                              <code>?event={item.slug}</code>
                              {item.themeId && (
                                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium">
                                  {item.themeId}
                                </span>
                              )}
                            </div>
                          </div>
                          {item.slug !== 'main' && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteClient(item.slug)}
                              className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                              title="Delete client event"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2 flex items-center justify-between text-xs">
                          <span className="text-stone-600">
                            Client PIN:{' '}
                            <strong className="text-stone-900 font-mono">
                              {item.clientPasscode || 'Not set'}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              const info = `Client Portal: ${buildClientPortalUrl(
                                item.slug
                              )}\nEvent Code: ${item.slug}\nPIN: ${
                                item.clientPasscode || '(set PIN in Studio -> Share)'
                              }`;
                              await navigator.clipboard.writeText(info);
                              markCopied(item.slug);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 hover:underline cursor-pointer"
                          >
                            {copiedId === item.slug ? (
                              <>
                                <Check className="h-3 w-3" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy Login
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await onSwitchSlug(item.slug);
                              setSection('designer');
                            }}
                            className="flex-1 rounded-xl bg-[#151210] py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
                          >
                            Customize Design
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onSwitchSlug(item.slug);
                              setSection('analytics');
                            }}
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                          >
                            RSVPs
                          </button>
                          <a
                            href={buildClientPortalUrl(item.slug)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                          >
                            Portal
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {section === 'analytics' && (
              <div className="max-w-4xl space-y-4">
                {clients.length > 0 && (
                  <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Inspecting Analytics For
                    </span>
                    <select
                      value={slug}
                      onChange={(e) => void onSwitchSlug(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800"
                    >
                      {clients.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.title || c.slug} ({c.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs">
                  <LiveDashboardTab
                    eventSlug={slug}
                    passcode={passcode}
                    onPasscodeChange={handlePasscodeChange}
                    remoteState={remoteState}
                    mode="super-admin"
                  />
                </div>
              </div>
            )}

            {section === 'setup' && (
              <div className="max-w-3xl rounded-2xl bg-white border border-stone-200 p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-amber-700" />
                  <h2 className="text-base font-semibold text-stone-900">
                    Supabase Schema &amp; Vercel Environment Setup
                  </h2>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Make sure these 3 environment variables are configured in Vercel (`Production` &amp; `Preview`) and the latest SQL below has been run in your Supabase SQL Editor:
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  <span className="rounded-lg bg-stone-100 border border-stone-200 px-3 py-1.5">
                    SUPABASE_URL
                  </span>
                  <span className="rounded-lg bg-stone-100 border border-stone-200 px-3 py-1.5">
                    SUPABASE_SERVICE_ROLE_KEY
                  </span>
                  <span className="rounded-lg bg-stone-100 border border-stone-200 px-3 py-1.5">
                    STUDIO_PASSCODE
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-stone-800">
                    Supabase Schema SQL (`supabase/schema.sql`)
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
                      markCopied('setup-sql');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#151210] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                  >
                    {copiedId === 'setup-sql' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied SQL
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy SQL
                      </>
                    )}
                  </button>
                </div>
                <pre className="rounded-xl bg-stone-950 text-stone-200 p-4 text-[11px] overflow-x-auto max-h-72">
                  {SUPABASE_SETUP_SQL}
                </pre>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
