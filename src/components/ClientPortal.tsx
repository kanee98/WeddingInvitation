import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Save,
  Sparkles,
  Users,
} from 'lucide-react';
import { THEME_PALETTES } from '../config/presets';
import {
  buildInvitationLiveUrl,
  checkPortalSession,
  loginToClientPortal,
  logoutPortal,
  normalizeEventSlug,
  saveClientQuickDetails,
  type ClientEditableSnapshot,
  type ClientPortalSession,
} from '../utils/supabaseClient';
import { openWhatsappUrl } from '../utils/whatsappRsvp';
import { LiveDashboardTab } from './LiveDashboardTab';

interface ClientPortalProps {
  initialSlug: string;
  onExitPortal: () => void;
}

const SESSION_STORAGE_KEY = 'invitation_client_session_v1';

function loadClientSession(expectedSlug?: string): ClientPortalSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClientPortalSession;
    if (!parsed.slug) return null;
    if (expectedSlug && expectedSlug !== 'main' && parsed.slug !== expectedSlug) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function ClientPortal({ initialSlug, onExitPortal }: ClientPortalProps) {
  const [slugInput, setSlugInput] = useState(initialSlug || 'main');
  const [pinInput, setPinInput] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [session, setSession] = useState<ClientPortalSession | null>(() =>
    loadClientSession(initialSlug)
  );

  // Restore active HttpOnly client session cookie cleanly on page reload
  useEffect(() => {
    void checkPortalSession().then((status) => {
      if (status.authenticated && status.role === 'client' && status.clientSession) {
        if (!initialSlug || initialSlug === 'main' || status.clientSession.slug === initialSlug) {
          setSession(status.clientSession);
        }
      }
    });
  }, [initialSlug]);

  const [singleGuestName, setSingleGuestName] = useState('');
  const [inviteMessageTemplate, setInviteMessageTemplate] = useState(
    'Warm greetings! We joyfully invite {guest} to celebrate our special day. Open your personal invitation here: {url}'
  );
  const [bulkGuestText, setBulkGuestText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [editForm, setEditForm] = useState<ClientEditableSnapshot>({
    deadline: '',
    whatsappNumber: '',
    whatsappHostLabel: '',
    secondaryWhatsappNumber: '',
    secondaryWhatsappLabel: '',
    parkingNote: '',
    accommodationNote: '',
    quote: '',
  });
  const [savingEdits, setSavingEdits] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editError, setEditError] = useState('');

  // Dynamic feature navigation strictly derived from Super Admin permissions
  const enabledTabs = useMemo(() => {
    const perms = session?.permissions;
    const tabs: Array<{
      id: 'analytics' | 'links' | 'details';
      label: string;
      description: string;
      icon: typeof BarChart3;
    }> = [];
    if (!perms || perms.showRsvpStats || perms.showOpenTracking) {
      tabs.push({
        id: 'analytics',
        label:
          perms?.showRsvpStats && perms?.showOpenTracking
            ? 'RSVPs & Telemetry'
            : perms?.showOpenTracking
              ? 'Open Tracking'
              : 'Guest RSVPs',
        description: 'Live attendance, seat counts & funnel',
        icon: BarChart3,
      });
    }
    if (!perms || perms.allowGuestLinkGenerator) {
      tabs.push({
        id: 'links',
        label: 'Guest Link Studio',
        description: 'Personalized URLs & WhatsApp invite',
        icon: Link2,
      });
    }
    if (perms?.allowQuickContentEdits) {
      tabs.push({
        id: 'details',
        label: 'Event Settings',
        description: 'Deadlines, WhatsApp & arrival notes',
        icon: Edit3,
      });
    }
    return tabs;
  }, [session?.permissions]);

  const [activeTab, setActiveTab] = useState<'analytics' | 'links' | 'details'>('analytics');

  useEffect(() => {
    if (enabledTabs.length > 0 && !enabledTabs.some((t) => t.id === activeTab)) {
      setActiveTab(enabledTabs[0].id);
    }
  }, [enabledTabs, activeTab]);

  useEffect(() => {
    if (session?.editableSnapshot) {
      setEditForm(session.editableSnapshot);
    }
  }, [session]);

  const markCopied = (id: string) => {
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!pinInput.trim()) {
      setLoginError('Please enter your Client Access PIN.');
      return;
    }
    setLoggingIn(true);
    try {
      const nextSession = await loginToClientPortal(slugInput, pinInput);
      setSession(nextSession);
      setEditForm(nextSession.editableSnapshot);
      try {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignore storage error
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    void logoutPortal();
    setSession(null);
    setPinInput('');
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleSaveDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSavingEdits(true);
    setEditStatus('');
    setEditError('');
    try {
      await saveClientQuickDetails(session.slug, session.passcode, editForm);
      const nextSession: ClientPortalSession = {
        ...session,
        editableSnapshot: editForm,
      };
      setSession(nextSession);
      try {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignore
      }
      setEditStatus('Saved! Your live invitation now reflects these updated details.');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save details.');
    } finally {
      setSavingEdits(false);
    }
  };

  const buildPersonalizedUrl = (guestName: string): string => {
    const cleanSlug = normalizeEventSlug(session?.slug || slugInput);
    const base = buildInvitationLiveUrl(cleanSlug);
    if (!guestName.trim()) return base;
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}guest=${encodeURIComponent(guestName.trim())}`;
  };

  const formatWhatsappInvite = (guestName: string): string => {
    const url = buildPersonalizedUrl(guestName);
    const body = inviteMessageTemplate
      .replace(/\{guest\}/gi, guestName.trim() || 'you & your family')
      .replace(/\{url\}/gi, url);
    return `https://wa.me/?text=${encodeURIComponent(body)}`;
  };

  const bulkGuests = useMemo(() => {
    return bulkGuestText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 150);
  }, [bulkGuestText]);

  const inputCls =
    'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none';

  /* ==================== SILICON VALLEY SAAS CLIENT LOGIN SCREEN ==================== */
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12 font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-2xl border border-slate-200 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-300 shadow-sm">
              <Lock className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-700">
              Couple &amp; Host Workspace
            </p>
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
              Sign In to Client Portal
            </h1>
            <p className="text-xs leading-relaxed text-slate-500">
              Enter your Event Code and personal Access PIN to track live guest RSVPs, monitor opens, and create bespoke guest links.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Event Code / Slug
              </label>
              <input
                type="text"
                value={slugInput}
                onChange={(e) => setSlugInput(e.target.value)}
                placeholder="main"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Access PIN
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter your PIN"
                className={inputCls}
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
              className="w-full rounded-xl bg-slate-900 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loggingIn ? 'Authenticating...' : 'Open Client Dashboard'}
            </button>
          </form>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={onExitPortal}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Live Invitation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const liveUrl = buildInvitationLiveUrl(session.slug);
  const singleUrl = buildPersonalizedUrl(singleGuestName);
  const clientTheme = THEME_PALETTES[session.themeId] ?? THEME_PALETTES['ivory-gold'];
  const themeAccent = clientTheme.vars['--color-accent'] ?? '#9C7A4C';

  /* ==================== SILICON VALLEY SAAS CLIENT DASHBOARD SHELL ==================== */
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-slate-50 text-slate-900 font-sans">
      {/* Left Navigation Sidebar */}
      <aside className="w-full lg:w-72 shrink-0 bg-[#0F172A] text-slate-100 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col">
        {/* Event Identity Card in Sidebar */}
        <div className="p-5 border-b border-slate-800 space-y-3">
          <div className="flex items-center gap-3">
            {session.heroImage ? (
              <img
                src={session.heroImage}
                alt={session.title}
                className="h-11 w-11 rounded-xl object-cover border border-white/20 shrink-0"
              />
            ) : (
              <div
                className="h-11 w-11 rounded-xl flex items-center justify-center font-semibold text-sm text-white shrink-0"
                style={{ backgroundColor: themeAccent }}
              >
                {session.monogram || session.title.slice(0, 2)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-white truncate">{session.title}</h1>
              <span
                className="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                style={{ backgroundColor: themeAccent }}
              >
                {session.permissions.packageName || 'Client Portal'}
              </span>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 space-y-0.5">
            {session.displayDate && <div className="truncate">{session.displayDate}</div>}
            <div className="truncate">
              Suite: <span className="text-slate-200">{clientTheme.name}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Permission-Scoped Navigation */}
        <nav className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto flex-1">
          {enabledTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: active ? themeAccent : undefined }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{t.label}</div>
                  <div
                    className={`hidden lg:block text-[10px] truncate ${
                      active ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    {t.description}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3.5 border-t border-slate-800 space-y-2 bg-slate-950/50">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(liveUrl);
                markCopied('sidebar-url');
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 py-2 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {copiedId === 'sidebar-url' ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy Link
                </>
              )}
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 py-2 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
            >
              <ExternalLink className="h-3 w-3 text-amber-400" /> View Card
            </a>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 py-1.5 text-[11px] text-slate-400 hover:text-white hover:bg-slate-900 cursor-pointer"
          >
            <LogOut className="h-3 w-3" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-hidden">
        <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-900 truncate">
              {enabledTabs.find((t) => t.id === activeTab)?.label || 'Client Workspace'}
            </h2>
            <span className="hidden sm:inline-flex rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
              <code>?event={session.slug}</code>
            </span>
          </div>

          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open Live Invitation
          </a>
        </header>

        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          <div className="mx-auto max-w-4xl space-y-6">
            {enabledTabs.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No workspace features are enabled for this invitation yet. Please contact your designer.
              </div>
            )}

            {activeTab === 'analytics' &&
              (session.permissions.showRsvpStats || session.permissions.showOpenTracking) && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xs">
                  <LiveDashboardTab
                    eventSlug={session.slug}
                    passcode={session.passcode}
                    remoteState={{ status: 'live', hasLocalDraft: false }}
                    mode="client"
                    hideUnlockControls
                    permissions={session.permissions}
                  />
                </div>
              )}

            {activeTab === 'links' && session.permissions.allowGuestLinkGenerator && (
              <div className="space-y-6">
                {/* Single Guest Link Builder */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Personalized Guest Invitation Builder
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Addresses the envelope personally to your guest and tracks exactly when they unseal it.
                      </p>
                    </div>
                    <Sparkles className="h-5 w-5 text-amber-600 shrink-0" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Guest or Family Name
                      </label>
                      <input
                        type="text"
                        value={singleGuestName}
                        onChange={(e) => setSingleGuestName(e.target.value)}
                        placeholder="e.g. Mr. & Mrs. Perera & Family"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Generated Tracked Link
                      </label>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 truncate font-mono">
                        {singleUrl}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      WhatsApp Message Template (Use <code>{'{guest}'}</code> &amp;{' '}
                      <code>{'{url}'}</code>)
                    </label>
                    <textarea
                      rows={2}
                      value={inviteMessageTemplate}
                      onChange={(e) => setInviteMessageTemplate(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(singleUrl);
                        markCopied('single-url');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      {copiedId === 'single-url' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Link!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-amber-600" /> Copy Personal Link
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openWhatsappUrl(formatWhatsappInvite(singleGuestName))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1f6f43] px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Send via WhatsApp
                    </button>
                  </div>
                </div>

                {/* Batch Generator */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Batch Guest List Generator (Up to 150 Guests)
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Paste guest names (one per line) to create individual tracked links and 1-tap WhatsApp dispatches.
                      </p>
                    </div>
                    <Users className="h-5 w-5 text-amber-600 shrink-0" />
                  </div>

                  <textarea
                    rows={4}
                    value={bulkGuestText}
                    onChange={(e) => setBulkGuestText(e.target.value)}
                    placeholder={'Mr. & Mrs. Wijeratne\nKasun & Tharushi\nAunty Malini'}
                    className={inputCls}
                  />

                  {bulkGuests.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                          {bulkGuests.length} personalized links generated
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const allText = bulkGuests
                              .map((g) => `${g}: ${buildPersonalizedUrl(g)}`)
                              .join('\n');
                            await navigator.clipboard.writeText(allText);
                            markCopied('bulk-all');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedId === 'bulk-all' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /> Copied All!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy All Links
                            </>
                          )}
                        </button>
                      </div>

                      <div className="rounded-xl border border-slate-200 divide-y divide-slate-200 max-h-80 overflow-y-auto">
                        {bulkGuests.map((guest, idx) => {
                          const url = buildPersonalizedUrl(guest);
                          const rowKey = `row-${idx}`;
                          return (
                            <div
                              key={`${guest}-${idx}`}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 text-xs bg-white hover:bg-slate-50"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 truncate">
                                  {guest}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate font-mono">
                                  {url}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await navigator.clipboard.writeText(url);
                                    markCopied(rowKey);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                                >
                                  {copiedId === rowKey ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-600" /> Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" /> Copy
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openWhatsappUrl(formatWhatsappInvite(guest))}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#1f6f43] px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-110 cursor-pointer"
                                >
                                  <MessageCircle className="h-3 w-3" /> Send
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'details' && session.permissions.allowQuickContentEdits && (
              <form
                onSubmit={handleSaveDetails}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Event Notes &amp; RSVP Contacts
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Safely update your RSVP deadline, WhatsApp recipient numbers, and venue arrival notes without altering the layout design.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      RSVP Reply Deadline
                    </label>
                    <input
                      type="text"
                      value={editForm.deadline}
                      onChange={(e) => setEditForm((f) => ({ ...f, deadline: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Primary WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={editForm.whatsappNumber}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, whatsappNumber: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Primary Side Label
                    </label>
                    <input
                      type="text"
                      value={editForm.whatsappHostLabel}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, whatsappHostLabel: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      2nd WhatsApp Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={editForm.secondaryWhatsappNumber}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, secondaryWhatsappNumber: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Venue Parking &amp; Arrival Note
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.parkingNote}
                    onChange={(e) => setEditForm((f) => ({ ...f, parkingNote: e.target.value }))}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Guest Accommodation Note
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.accommodationNote}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, accommodationNote: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Welcome Quote / Blessing Line
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.quote}
                    onChange={(e) => setEditForm((f) => ({ ...f, quote: e.target.value }))}
                    className={inputCls}
                  />
                </div>

                {editStatus && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    {editStatus}
                  </p>
                )}
                {editError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {editError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingEdits}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingEdits ? 'Saving Live...' : 'Save Live Changes'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
