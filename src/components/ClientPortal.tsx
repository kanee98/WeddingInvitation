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
import { BotanicalDivider } from './Ornament';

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
    if (!parsed.slug || !parsed.passcode) return null;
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

  // Dynamic feature tabs strictly derived from Super Admin permissions
  const enabledTabs = useMemo(() => {
    const perms = session?.permissions;
    const tabs: Array<{ id: 'analytics' | 'links' | 'details'; label: string; icon: typeof BarChart3 }> = [];
    if (!perms || perms.showRsvpStats || perms.showOpenTracking) {
      tabs.push({
        id: 'analytics',
        label:
          perms?.showRsvpStats && perms?.showOpenTracking
            ? 'RSVPs & Opens'
            : perms?.showOpenTracking
              ? 'Open Tracker'
              : 'Live RSVPs',
        icon: BarChart3,
      });
    }
    if (!perms || perms.allowGuestLinkGenerator) {
      tabs.push({ id: 'links', label: 'Guest Links', icon: Link2 });
    }
    if (perms?.allowQuickContentEdits) {
      tabs.push({ id: 'details', label: 'Event Details', icon: Edit3 });
    }
    return tabs;
  }, [session?.permissions]);

  const [activeTab, setActiveTab] = useState<'analytics' | 'links' | 'details'>('analytics');

  useEffect(() => {
    if (enabledTabs.length > 0 && !enabledTabs.some((t) => t.id === activeTab)) {
      setActiveTab(enabledTabs[0].id);
    }
  }, [enabledTabs, activeTab]);

  // Apply the client's exact wedding design theme & fonts to their portal
  useEffect(() => {
    if (!session?.themeId) return;
    const palette = THEME_PALETTES[session.themeId];
    if (!palette) return;
    const root = document.documentElement;
    Object.entries(palette.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.style.setProperty(
      '--font-serif',
      palette.fonts?.serif ?? "'Cormorant Garamond', Georgia, serif"
    );
    root.style.setProperty(
      '--font-script',
      palette.fonts?.script ?? "'Great Vibes', cursive"
    );
    root.style.setProperty(
      '--font-sans',
      palette.fonts?.sans ?? "'Plus Jakarta Sans', system-ui, sans-serif"
    );
    root.dataset.designMotif = palette.motif ?? 'classic-editorial';
    root.dataset.cardShape = palette.cardShape ?? 'classic';
  }, [session?.themeId]);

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
      setEditStatus('Saved! Your live invitation now displays these updated details.');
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
    'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none';

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] paper-grain flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md stationery-card rounded-3xl p-7 sm:p-10 space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/50 text-[var(--color-accent)]">
              <Lock className="h-5 w-5" />
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--color-accent)]">
              Private Couple &amp; Host Access
            </p>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)]">
              Client Portal
            </h1>
            <BotanicalDivider className="my-4" />
            <p className="text-xs leading-relaxed text-[var(--color-muted)]">
              Sign in with your Event Code &amp; Access PIN to open your tailored wedding control center.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)] mb-1.5">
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
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)] mb-1.5">
                Client Access PIN
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN provided by your designer"
                className={inputCls}
                required
              />
            </div>

            {loginError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[var(--color-ink)] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition-all disabled:opacity-60 cursor-pointer"
            >
              {loggingIn ? 'Verifying...' : 'Open My Dashboard'}
            </button>
          </form>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onExitPortal}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Invitation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const liveUrl = buildInvitationLiveUrl(session.slug);
  const singleUrl = buildPersonalizedUrl(singleGuestName);
  const clientTheme = THEME_PALETTES[session.themeId] ?? THEME_PALETTES['ivory-gold'];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] paper-grain pb-16 text-[var(--color-ink)]">
      {/* Dynamic Branded Client Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {session.heroImage && (
              <img
                src={session.heroImage}
                alt={session.title}
                className="h-10 w-10 rounded-full object-cover border border-[var(--color-accent)]/50 shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif-display text-xl sm:text-2xl font-medium text-[var(--color-ink)] truncate">
                  {session.title}
                </h1>
                <span className="rounded-full bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                  {session.permissions.packageName || 'Client Portal'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--color-muted)] truncate">
                {clientTheme.name}
                {session.displayDate ? ` • ${session.displayDate}` : ''}
                {session.locationShort ? ` • ${session.locationShort}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)]"
            >
              <ExternalLink className="h-3 w-3 text-[var(--color-accent)]" />
              <span className="hidden sm:inline">View Invitation</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[11px] text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-6 space-y-6">
        {/* Adaptive Tabs — ONLY shows tools enabled for this client */}
        {enabledTabs.length > 1 && (
          <div
            className="grid gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 mx-auto"
            style={{
              gridTemplateColumns: `repeat(${enabledTabs.length}, minmax(0, 1fr))`,
              maxWidth: enabledTabs.length === 2 ? '28rem' : '38rem',
            }}
          >
            {enabledTabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-ink)] text-[var(--color-bg)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {enabledTabs.length === 0 && (
          <div className="stationery-card rounded-3xl p-8 text-center text-sm text-[var(--color-muted)]">
            No dashboard tools are currently enabled on this account. Contact your designer for access.
          </div>
        )}

        {activeTab === 'analytics' &&
          (session.permissions.showRsvpStats || session.permissions.showOpenTracking) && (
            <div className="stationery-card rounded-3xl p-5 sm:p-7">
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
            <div className="stationery-card rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    1. Create Personalized Guest Invitation Link
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    Addresses your invitation envelope personally to that guest or family.
                  </p>
                </div>
                <Sparkles className="h-5 w-5 text-[var(--color-accent)] shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
                    Generated Invitation Link
                  </label>
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/40 px-3 py-2.5 text-xs text-[var(--color-ink)] truncate font-mono">
                    {singleUrl}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
                  WhatsApp Message Template (Use <code>{'{guest}'}</code> &amp; <code>{'{url}'}</code>)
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer"
                >
                  {copiedId === 'single-url' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Link!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Copy Link
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openWhatsappUrl(formatWhatsappInvite(singleGuestName))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1f6f43] px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Send Invite on WhatsApp
                </button>
              </div>
            </div>

            <div className="stationery-card rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    2. Batch Guest List Generator (Up to 150 Guests)
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    Paste guest names (one per line) to generate personalized links &amp; WhatsApp buttons at once.
                  </p>
                </div>
                <Users className="h-5 w-5 text-[var(--color-accent)] shrink-0" />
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
                    <span className="text-xs font-medium text-[var(--color-muted)]">
                      {bulkGuests.length} personalized links ready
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
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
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

                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] divide-y divide-[var(--color-border)]/70 max-h-80 overflow-y-auto">
                    {bulkGuests.map((guest, idx) => {
                      const url = buildPersonalizedUrl(guest);
                      const rowKey = `row-${idx}`;
                      return (
                        <div
                          key={`${guest}-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--color-ink)] truncate">
                              {guest}
                            </div>
                            <div className="text-[10px] text-[var(--color-muted)] truncate font-mono">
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
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[10px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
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
                              className="inline-flex items-center gap-1 rounded-lg bg-[#1f6f43] px-2.5 py-1 text-[10px] font-semibold text-white hover:brightness-110 cursor-pointer"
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
            className="stationery-card rounded-3xl p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                Update Invitation Notes &amp; RSVP Contacts
              </h2>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Safe details you can update anytime without altering your custom layout design.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1">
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
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800">
                {editStatus}
              </p>
            )}
            {editError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">
                {editError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingEdits}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savingEdits ? 'Saving Live...' : 'Save Live Changes'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
