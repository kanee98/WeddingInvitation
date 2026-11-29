import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import {
  BarChart3,
  Check,
  CloudUpload,
  Copy,
  Database,
  ExternalLink,
  Eye,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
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
  checkPortalSession,
  deleteLiveInvitation,
  listLiveInvitations,
  loadSavedPasscode,
  loginSuperAdmin,
  logoutPortal,
  migrateConfigDataUrlsToSupabase,
  normalizeEventSlug,
  saveLiveInvitation,
  savePasscode,
  type InvitationSummary,
} from '../utils/supabaseClient';
import { CustomizerDrawer } from './CustomizerDrawer';
import { EnvelopeIntro } from './EnvelopeIntro';
import { FlowerPetals } from './FlowerPetals';
import { Footer } from './Footer';
import { InvitationCanvasShell } from './InvitationCanvasShell';
import { InvitationExperienceRouter } from './InvitationExperienceRouter';
import { LiveDashboardTab } from './LiveDashboardTab';

interface SuperAdminDashboardProps {
  config: EventConfig;
  slug: string;
  remoteState: CloudRemoteState;
  remoteClientPasscode: string;
  onRemoteClientPasscodeChange: (next: string) => void;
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

/**
 * Isolated Silicon-Valley SaaS neutral palette tokens so client theme switches
 * NEVER bleed into or compromise the readability of the Super Admin editor chrome.
 */
const SAAS_EDITOR_TOKENS: CSSProperties = {
  '--color-bg': '#F8FAFC',
  '--color-surface': '#FFFFFF',
  '--color-surface-alt': '#F1F5F9',
  '--color-ink': '#0F172A',
  '--color-muted': '#475569',
  '--color-accent': '#9A6E2A',
  '--color-accent-soft': '#F5ECD8',
  '--color-border': 'rgba(15, 23, 42, 0.12)',
} as CSSProperties;

export function SuperAdminDashboard({
  config,
  slug,
  remoteState,
  remoteClientPasscode,
  onRemoteClientPasscodeChange,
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
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [localDevMode, setLocalDevMode] = useState(false);
  const [loginInput, setLoginInput] = useState(loadSavedPasscode);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [clients, setClients] = useState<InvitationSummary[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [newSlugInput, setNewSlugInput] = useState('');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('mobile');
  const [replayIntroKey, setReplayIntroKey] = useState(0);
  const [showIntroPreview, setShowIntroPreview] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Unified top-bar cloud save state
  const [savingTop, setSavingTop] = useState(false);
  const [topSaveMessage, setTopSaveMessage] = useState('');
  const [topSaveError, setTopSaveError] = useState('');

  const markCopied = (id: string) => {
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handlePasscodeChange = (next: string) => {
    setPasscode(next);
    savePasscode(next);
  };

  // Verify HttpOnly session cookie on load (or auto-enter local Vite dev mode)
  useEffect(() => {
    let cancelled = false;
    void checkPortalSession().then((status) => {
      if (cancelled) return;
      if (status.localOnly) {
        setLocalDevMode(true);
        setAuthenticated(true);
      } else if (status.authenticated && status.role === 'super-admin') {
        setAuthenticated(true);
      }
      setAuthChecking(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadClients = useCallback(async () => {
    if (!authenticated && !passcode.trim()) return;
    setLoadingClients(true);
    const res = await listLiveInvitations(passcode);
    if (res.configured) {
      setClients(res.invitations);
      const match = res.invitations.find((c) => c.slug === slug);
      if (match && typeof match.clientPasscode === 'string' && !remoteClientPasscode) {
        onRemoteClientPasscodeChange(match.clientPasscode);
      }
    }
    setLoadingClients(false);
  }, [authenticated, passcode, slug, remoteClientPasscode, onRemoteClientPasscodeChange]);

  useEffect(() => {
    if (authenticated) {
      void loadClients();
    }
  }, [authenticated, loadClients]);

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginInput.trim()) {
      setLoginError('Enter your STUDIO_PASSCODE.');
      return;
    }
    setLoggingIn(true);
    try {
      await loginSuperAdmin(loginInput);
      handlePasscodeChange(loginInput.trim());
      setAuthenticated(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutPortal();
    setAuthenticated(false);
    handlePasscodeChange('');
    setLoginInput('');
  };

  // Unified One-Click Publish right from Top Header Bar
  const handleQuickSaveLive = async () => {
    setTopSaveError('');
    setTopSaveMessage('');
    if (!authenticated && !passcode.trim()) {
      setTopSaveError('Please authenticate as Super Admin first.');
      return;
    }
    setSavingTop(true);
    try {
      const { cleanedConfig, uploadedCount } = await migrateConfigDataUrlsToSupabase(
        config,
        slug,
        passcode,
        (msg) => setTopSaveMessage(msg)
      );
      const res = await saveLiveInvitation(
        slug,
        cleanedConfig,
        passcode,
        undefined,
        remoteClientPasscode
      );
      onCloudSaved(cleanedConfig, res.slug, res.updatedAt);
      setTopSaveMessage(
        `Saved Live${uploadedCount > 0 ? ` (+${uploadedCount} media uploaded)` : ''}${res.schemaMigrationRecommended ? ' — Run schema.sql in Supabase once' : ''
        }`
      );
      void loadClients();
      window.setTimeout(() => setTopSaveMessage(''), 4500);
    } catch (err) {
      setTopSaveError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSavingTop(false);
    }
  };

  const handleCreateOrOpenClient = async () => {
    const clean = normalizeEventSlug(newSlugInput);
    if (!clean) return;
    await onSwitchSlug(clean);
    setNewSlugInput('');
    setSection('designer');
  };

  const handleDeleteClient = async (targetSlug: string) => {
    if (targetSlug === 'main') return;
    try {
      await deleteLiveInvitation(targetSlug, passcode);
      if (slug === targetSlug) {
        await onSwitchSlug('main');
      }
      await loadClients();
    } catch {
      // Ignore unauthorized delete
    }
  };

  // Loading gate check
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-white text-sm">
        Verifying Super Admin session...
      </div>
    );
  }

  // Real Cryptographic Login Screen for Super Admin (#/admin or #/studio)
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-2xl border border-slate-200 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-700">
              Agency Command Center
            </p>
            <h1 className="text-2xl font-semibold text-slate-900">Super Admin Sign In</h1>
            <p className="text-xs text-slate-500">
              Enter your <code>STUDIO_PASSCODE</code> to unlock client invitations, live design studio, and analytics.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Super Admin Passcode
              </label>
              <input
                type="password"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="Enter STUDIO_PASSCODE"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                required
              />
            </div>

            {loginError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-slate-900 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {loggingIn ? 'Authenticating...' : 'Unlock Super Admin'}
            </button>
          </form>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onExitStudio}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Return to Public Invitation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'clients', label: `Clients (${clients.length})`, icon: FolderKanban },
    { id: 'designer', label: 'Design Studio', icon: Palette },
    { id: 'analytics', label: 'RSVPs & Opens', icon: BarChart3 },
    { id: 'setup', label: 'Cloud & SQL Setup', icon: Database },
  ];

  const activeTheme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-slate-50 text-slate-900 font-sans">
      {/* ==================== LEFT SAAS AGENCY SIDEBAR ==================== */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#0F172A] text-slate-100 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="font-semibold tracking-tight text-sm text-white">
                Super Admin
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              Event: <code className="text-amber-300">{slug}</code>
            </p>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${remoteState.status === 'live'
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-amber-500/20 text-amber-200'
              }`}
          >
            {localDevMode ? 'Vite Local' : remoteState.status === 'live' ? 'Synced' : 'Cloud'}
          </span>
        </div>

        <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${active
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-800 space-y-2 bg-slate-950/50">
          <div className="grid grid-cols-2 gap-1.5">
            <a
              href={buildInvitationLiveUrl(slug)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-[11px] text-slate-200 hover:bg-slate-800"
            >
              <ExternalLink className="h-3 w-3 text-amber-400" /> Live
            </a>
            <button
              type="button"
              onClick={onExitStudio}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <Eye className="h-3 w-3" /> Guest View
            </button>
          </div>
          {!localDevMode && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 py-1.5 text-[11px] text-slate-400 hover:text-white hover:bg-slate-900 cursor-pointer"
            >
              <LogOut className="h-3 w-3" /> Lock / Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* ==================== RIGHT WORKSPACE AREA ==================== */}
      <main className="flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-hidden">
        {/* Persistent Top Header Bar with Sticky Save Live CTA */}
        <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-3">
            <h1 className="text-sm font-semibold text-slate-900 truncate">
              {section === 'overview' && 'Agency Command Overview'}
              {section === 'clients' && 'Client Invitations & Access Control'}
              {section === 'designer' &&
                `${config.hero.primaryName}${config.hero.secondaryName ? ` & ${config.hero.secondaryName}` : ''
                }`}
              {section === 'analytics' && `Live RSVPs & Open Tracking (${slug})`}
              {section === 'setup' && 'Supabase & Vercel Configuration'}
            </h1>
            <span className="hidden md:inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-medium text-slate-700">
              {activeTheme.name}
            </span>
            {remoteState.hasLocalDraft && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Unsaved edits
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {topSaveMessage && (
              <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-medium text-emerald-700">
                <Check className="h-3 w-3" /> {topSaveMessage}
              </span>
            )}
            {topSaveError && (
              <span className="hidden md:inline-flex items-center rounded-full bg-red-50 border border-red-200 px-3 py-1 text-[11px] font-medium text-red-700">
                {topSaveError}
              </span>
            )}
            <a
              href={buildClientPortalUrl(slug)}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400"
            >
              <Lock className="h-3 w-3 text-amber-600" />
              <span>Client Portal</span>
            </a>
            <button
              type="button"
              onClick={() => void handleQuickSaveLive()}
              disabled={savingTop || localDevMode}
              title={
                localDevMode
                  ? 'Deploy on Vercel (or run vercel dev) to save live to Supabase'
                  : 'Save changes live to Supabase for all devices'
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>{savingTop ? 'Saving...' : 'Save Live'}</span>
            </button>
          </div>
        </header>

        {section === 'designer' ? (
          /* ==================== SPLIT-PANE STUDIO + LIVE PREVIEW ==================== */
          <div className="flex-1 min-h-0 flex flex-col xl:flex-row overflow-hidden">
            {/* Left Editor Column isolated in crisp Slate/White SaaS CSS vars */}
            <div
              style={SAAS_EDITOR_TOKENS}
              className="w-full xl:w-[500px] 2xl:w-[540px] shrink-0 h-full overflow-hidden border-r border-slate-200 bg-white"
            >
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
                externalPasscode={passcode}
                onExternalPasscodeChange={handlePasscodeChange}
                externalClientPin={remoteClientPasscode}
                onExternalClientPinChange={onRemoteClientPasscodeChange}
                sessionAuthenticated={authenticated && !localDevMode}
              />
            </div>

            {/* Right Interactive Live Preview Canvas with SCOPED client theme vars */}
            <div className="hidden lg:flex flex-1 flex-col min-w-0 bg-slate-200/80 overflow-hidden">
              <div className="h-11 shrink-0 bg-slate-100 border-b border-slate-200 px-4 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${previewViewport === 'mobile'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Mobile (390px)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${previewViewport === 'desktop'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-200'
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
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />{' '}
                    {showIntroPreview ? 'Hide Opening' : 'Test 3D Envelope'}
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

              <div className="flex-1 overflow-hidden p-3 sm:p-5 flex justify-center items-stretch">
                <div
                  className={`relative h-full shadow-2xl border border-slate-300 overflow-hidden transition-all duration-300 bg-white ${
                    previewViewport === 'mobile'
                      ? 'w-[390px] max-w-full rounded-[2.2rem] border-4 border-slate-800'
                      : 'w-full rounded-xl'
                  }`}
                >
                  {/* Viewport-Locked Interactive 3D Envelope Test Overlay (never scrolls off-screen!) */}
                  {showIntroPreview && (
                    <div className="absolute inset-0 z-50 overflow-hidden">
                      <InvitationCanvasShell config={config} scopedVars>
                        <FlowerPetals
                          active
                          eventType={config.eventType}
                          particleStyle={config.particleStyle}
                          contained
                        />
                        <EnvelopeIntro
                          key={replayIntroKey}
                          config={config}
                          guestName={guestName}
                          isOpen={false}
                          contained
                          onOpen={() => setShowIntroPreview(false)}
                        />
                      </InvitationCanvasShell>
                    </div>
                  )}

                  {/* Scrollable Multi-Architecture Live Preview Body */}
                  <div className="h-full w-full overflow-y-auto overflow-x-hidden">
                    <InvitationCanvasShell config={config} scopedVars>
                      <FlowerPetals
                        active
                        eventType={config.eventType}
                        particleStyle={config.particleStyle}
                        contained
                      />
                      <InvitationExperienceRouter
                        config={config}
                        guestName={guestName}
                        slug={slug}
                      />
                      <Footer
                        config={config}
                        onReplayEnvelope={() => {
                          setReplayIntroKey((k) => k + 1);
                          setShowIntroPreview(true);
                        }}
                      />
                    </InvitationCanvasShell>
                  </div>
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
                  <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Published Client Invitations
                    </div>
                    <div className="mt-2 text-3xl font-semibold text-slate-900">
                      {clients.length}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Multi-tenant slugs synced on Supabase
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Design Templates Available
                    </div>
                    <div className="mt-2 text-3xl font-semibold text-slate-900">
                      {Object.keys(THEME_PALETTES).length}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Lotus Mandala, Beeralu, Muhurtham &amp; Bespoke suites
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Currently Editing
                    </div>
                    <div className="mt-2 text-lg font-semibold text-slate-900 truncate">
                      {config.hero.primaryName}
                      {config.hero.secondaryName ? ` & ${config.hero.secondaryName}` : ''}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Slug: <code>{slug}</code> • {activeTheme.name}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Create or Switch Client Invitation
                  </h2>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={newSlugInput}
                      onChange={(e) => setNewSlugInput(e.target.value)}
                      placeholder="Enter new client slug (e.g. ananya-karthik)"
                      className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCreateOrOpenClient()}
                      disabled={!newSlugInput.trim()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-amber-700 disabled:opacity-45 cursor-pointer"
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
                    <h2 className="text-base font-semibold text-slate-900">
                      All Client Invitations
                    </h2>
                    <p className="text-xs text-slate-500">
                      Manage designs, Client Portal PINs, and enabled client dashboard tools.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadClients()}
                    disabled={loadingClients}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium hover:bg-slate-50 cursor-pointer"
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
                        className={`rounded-2xl bg-white border p-5 space-y-3 shadow-xs ${isCurrent ? 'border-amber-600 ring-1 ring-amber-500/30' : 'border-slate-200'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900 truncate">
                              {item.title || item.slug}
                            </h3>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                              <code>?event={item.slug}</code>
                              {item.themeId && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium">
                                  {item.themeId}
                                </span>
                              )}
                            </div>
                          </div>
                          {item.slug !== 'main' && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteClient(item.slug)}
                              className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                              title="Delete client event"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 flex items-center justify-between text-xs">
                          <span className="text-slate-600">
                            Client PIN:{' '}
                            <strong className="text-slate-900 font-mono">
                              {item.clientPasscode || 'Not set'}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              const info = `Client Portal: ${buildClientPortalUrl(
                                item.slug
                              )}\nEvent Code: ${item.slug}\nPIN: ${item.clientPasscode || '(set PIN in Studio -> Share)'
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
                            className="flex-1 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                          >
                            Customize Design
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onSwitchSlug(item.slug);
                              setSection('analytics');
                            }}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            RSVPs
                          </button>
                          <a
                            href={buildClientPortalUrl(item.slug)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
                  <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Inspecting Analytics For
                    </span>
                    <select
                      value={slug}
                      onChange={(e) => void onSwitchSlug(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
                    >
                      {clients.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.title || c.slug} ({c.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div
                  style={SAAS_EDITOR_TOKENS}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs"
                >
                  <LiveDashboardTab
                    eventSlug={slug}
                    passcode={passcode}
                    onPasscodeChange={handlePasscodeChange}
                    remoteState={remoteState}
                    mode="super-admin"
                    hideUnlockControls={authenticated && !localDevMode}
                  />
                </div>
              </div>
            )}

            {section === 'setup' && (
              <div className="max-w-3xl rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-amber-700" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Supabase Schema &amp; Vercel Environment Setup
                  </h2>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ensure these 3 environment variables are set in Vercel (<code>Production</code> &amp; <code>Preview</code>) and execute the SQL below once in Supabase SQL Editor:
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5">
                    SUPABASE_URL
                  </span>
                  <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5">
                    SUPABASE_SERVICE_ROLE_KEY
                  </span>
                  <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5">
                    STUDIO_PASSCODE
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-slate-800">
                    Supabase Schema SQL (<code>supabase/schema.sql</code>)
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
                      markCopied('setup-sql');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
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
                <pre className="rounded-xl bg-slate-950 text-slate-200 p-4 text-[11px] overflow-x-auto max-h-72">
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
