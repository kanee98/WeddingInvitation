import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  buildInvitationLiveUrl,
  loginToClientPortal,
  normalizeEventSlug,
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

  const [activeTab, setActiveTab] = useState<'analytics' | 'links'>('analytics');
  const [singleGuestName, setSingleGuestName] = useState('');
  const [inviteMessageTemplate, setInviteMessageTemplate] = useState(
    'Warm greetings! We joyfully invite {guest} to celebrate our special day. Open your personal invitation here: {url}'
  );
  const [bulkGuestText, setBulkGuestText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    setSession(null);
    setPinInput('');
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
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
              Sign in with your Event Code &amp; Access PIN to track live RSVPs, view guest open alerts, and generate personalized invite links.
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

  return (
    <div className="min-h-screen bg-[var(--color-bg)] paper-grain pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <h1 className="font-serif-display text-xl sm:text-2xl font-medium text-[var(--color-ink)] truncate">
                {session.title}
              </h1>
              <span className="hidden sm:inline-block rounded-full bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                Client Portal
              </span>
            </div>
            <p className="text-[11px] text-[var(--color-muted)] truncate">
              Event Code: <code>{session.slug}</code>
              {session.displayDate ? ` • ${session.displayDate}` : ''}
            </p>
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
        {/* Portal Navigation Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[var(--color-ink)] text-[var(--color-bg)]'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" /> RSVPs &amp; Opens
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('links')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
              activeTab === 'links'
                ? 'bg-[var(--color-ink)] text-[var(--color-bg)]'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" /> Guest Links
          </button>
        </div>

        {activeTab === 'analytics' && (
          <div className="stationery-card rounded-3xl p-5 sm:p-7">
            <LiveDashboardTab
              eventSlug={session.slug}
              passcode={session.passcode}
              remoteState={{ status: 'live', hasLocalDraft: false }}
              mode="client"
              hideUnlockControls
            />
          </div>
        )}

        {activeTab === 'links' && (
          <div className="space-y-6">
            {/* Single Personalized Guest URL Builder */}
            <div className="stationery-card rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    1. Create Personalized Guest Invitation Link
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    Addresses the envelope seal &amp; hero greeting personally to that guest/family AND lets you track when they open it in your Open Tracker.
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

            {/* Bulk Guest List Link Generator */}
            <div className="stationery-card rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    2. Batch Guest List Generator (Up to 150 Guests)
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    Paste your guest names below (one name per line) to instantly create individual tracked links &amp; 1-tap WhatsApp sends.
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
      </main>
    </div>
  );
}
