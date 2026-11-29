import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  MailOpen,
  Monitor,
  Music,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  Users,
  Utensils,
  XCircle,
} from 'lucide-react';
import type { CloudRemoteState } from '../hooks/useEventConfig';
import type { ClientPermissions } from '../types/event';
import { downloadTextFile } from '../utils/configExport';
import {
  deleteCloudRsvp,
  fetchOpenTrackingDashboard,
  fetchRsvpDashboard,
  type OpenTrackingDashboardData,
  type RsvpDashboardData,
} from '../utils/supabaseClient';
import { loadSavedRsvps } from './RsvpSection';

interface LiveDashboardTabProps {
  eventSlug: string;
  passcode: string;
  onPasscodeChange?: (next: string) => void;
  remoteState: CloudRemoteState;
  onExportLocalCsv?: () => void;
  mode?: 'super-admin' | 'client';
  hideUnlockControls?: boolean;
  permissions?: Partial<ClientPermissions>;
}

type SubView = 'rsvps' | 'opens';
type RsvpFilter = 'all' | 'attending' | 'declined';

function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function DeviceIcon({ type }: { type: string }) {
  if (type === 'mobile') return <Smartphone className="h-3 w-3" />;
  if (type === 'tablet') return <Tablet className="h-3 w-3" />;
  return <Monitor className="h-3 w-3" />;
}

export function LiveDashboardTab({
  eventSlug,
  passcode,
  onPasscodeChange,
  remoteState,
  onExportLocalCsv,
  mode = 'super-admin',
  hideUnlockControls = false,
  permissions,
}: LiveDashboardTabProps) {
  const showRsvps = permissions?.showRsvpStats ?? true;
  const showOpens = permissions?.showOpenTracking ?? true;
  const canCsv = permissions?.allowCsvExport ?? true;

  const [subView, setSubView] = useState<SubView>(() =>
    !showRsvps && showOpens ? 'opens' : 'rsvps'
  );
  const [filter, setFilter] = useState<RsvpFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [rsvpData, setRsvpData] = useState<RsvpDashboardData | null>(null);
  const [openData, setOpenData] = useState<OpenTrackingDashboardData | null>(null);

  useEffect(() => {
    if (!showRsvps && showOpens && subView === 'rsvps') {
      setSubView('opens');
    } else if (showRsvps && !showOpens && subView === 'opens') {
      setSubView('rsvps');
    }
  }, [showRsvps, showOpens, subView]);

  const loadDashboard = useCallback(async () => {
    if (!hideUnlockControls && !passcode.trim()) {
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [rsvps, opens] = await Promise.all([
        showRsvps ? fetchRsvpDashboard(eventSlug, passcode) : Promise.resolve(null),
        showOpens ? fetchOpenTrackingDashboard(eventSlug, passcode) : Promise.resolve(null),
      ]);
      setRsvpData(rsvps);
      setOpenData(opens);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load live analytics.');
    } finally {
      setLoading(false);
    }
  }, [eventSlug, passcode, showRsvps, showOpens, hideUnlockControls]);

  useEffect(() => {
    if ((hideUnlockControls || passcode.trim()) && remoteState.status !== 'local-only') {
      void loadDashboard();
    }
  }, [loadDashboard, passcode, hideUnlockControls, remoteState.status]);

  const handleDeleteRsvp = async (id: string) => {
    if (!passcode.trim()) return;
    try {
      await deleteCloudRsvp(id, passcode);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete RSVP.');
    }
  };

  const handleExportCloudCsv = () => {
    if (!rsvpData) return;
    const header = [
      'Submitted At',
      'Event Slug',
      'Name',
      'Attending',
      'Seats',
      'Phone',
      'Email',
      'Menu Preference',
      'Dietary Notes',
      'Song Request',
      'WhatsApp Side',
      'Message',
    ];
    const rows = rsvpData.rsvps.map((r) => [
      r.created_at,
      r.slug,
      r.full_name,
      r.attending ? 'Attending' : 'Declined',
      String(r.guest_count),
      r.phone,
      r.email,
      r.meal_preference,
      r.dietary_notes,
      r.song_request,
      r.whatsapp_side,
      r.message,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadTextFile(`${eventSlug}-live-rsvps.csv`, csv, 'text/csv;charset=utf-8');
  };

  const filteredRsvps = useMemo(() => {
    if (!rsvpData) return [];
    const q = searchQuery.trim().toLowerCase();
    return rsvpData.rsvps.filter((item) => {
      if (filter === 'attending' && !item.attending) return false;
      if (filter === 'declined' && item.attending) return false;
      if (!q) return true;
      return (
        item.full_name.toLowerCase().includes(q) ||
        item.meal_preference.toLowerCase().includes(q) ||
        item.song_request.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [rsvpData, filter, searchQuery]);

  const inputCls =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none';

  const localBackupCount = loadSavedRsvps().length;

  const totalViews = openData?.totalViews ?? 0;
  const uniqueOpens = openData?.uniqueVisitors ?? 0;
  const unsealCount = openData?.uniqueEnvelopeOpens ?? 0;
  const totalResponses = rsvpData?.stats.totalResponses ?? 0;
  const confirmedSeats = rsvpData?.stats.totalAttendingSeats ?? 0;
  const attendingParties = rsvpData?.stats.attendingParties ?? 0;
  const declinedParties = rsvpData?.stats.declinedParties ?? 0;
  const unsealPct = uniqueOpens > 0 ? Math.min(100, Math.round((unsealCount / uniqueOpens) * 100)) : 0;
  const rsvpConversionPct =
    uniqueOpens > 0 ? Math.min(100, Math.round((totalResponses / uniqueOpens) * 100)) : 0;
  const attendRatePct =
    totalResponses > 0 ? Math.round((attendingParties / totalResponses) * 100) : 0;

  return (
    <div className="space-y-5 font-sans">
      {/* Header & Unlock Controls */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900">
              Live Telemetry &amp; Guest Ledger
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Event <code>{eventSlug}</code> · Synced with Supabase real-time records
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading || (!hideUnlockControls && !passcode.trim())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {!hideUnlockControls && (
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
            <input
              type="password"
              value={passcode}
              onChange={(e) => onPasscodeChange?.(e.target.value)}
              placeholder="Enter Studio Passcode to view live guest stats"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void loadDashboard()}
              disabled={loading || !passcode.trim()}
              className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Load
            </button>
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
            {error}
          </p>
        )}
      </div>

      {/* KPI Metrics Grid */}
      {(openData || rsvpData) && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {showOpens && (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <span>Unique Visitors</span>
                    <Eye className="h-3.5 w-3.5 text-amber-600" />
                  </div>
                  <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
                    {uniqueOpens}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {totalViews} total page impressions
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <span>Unseal Rate</span>
                    <MailOpen className="h-3.5 w-3.5 text-amber-600" />
                  </div>
                  <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
                    {unsealPct}%
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${unsealPct}%` }}
                    />
                  </div>
                </div>
              </>
            )}

            {showRsvps && (
              <>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                    <span>Confirmed Seats</span>
                    <Users className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div className="mt-1.5 text-2xl font-semibold text-emerald-950 tabular-nums">
                    {confirmedSeats}
                  </div>
                  <div className="mt-1 text-[11px] text-emerald-800/80">
                    {attendingParties} attending · {attendRatePct}% acceptance
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <span>Total Replies</span>
                    <XCircle className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
                    {totalResponses}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {declinedParties} declined · {rsvpConversionPct}% of visitors
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Visual Guest Funnel + Menu Distribution + Devices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showOpens && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Engagement Funnel
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Smartphone className="h-3 w-3" /> {openData?.deviceCounts.mobile ?? 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Monitor className="h-3 w-3" /> {openData?.deviceCounts.desktop ?? 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Tablet className="h-3 w-3" /> {openData?.deviceCounts.tablet ?? 0}
                    </span>
                  </div>
                </div>
                <div className="space-y-2 text-[11px]">
                  <div>
                    <div className="flex justify-between text-slate-700 mb-1">
                      <span>1. Link Opened</span>
                      <span className="font-semibold tabular-nums">{uniqueOpens}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-slate-800 w-full" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-700 mb-1">
                      <span>2. Envelope Unsealed</span>
                      <span className="font-semibold tabular-nums">
                        {unsealCount} ({unsealPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${unsealPct}%` }}
                      />
                    </div>
                  </div>
                  {showRsvps && (
                    <div>
                      <div className="flex justify-between text-slate-700 mb-1">
                        <span>3. RSVP Submitted</span>
                        <span className="font-semibold tabular-nums">
                          {totalResponses} ({rsvpConversionPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{ width: `${rsvpConversionPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {showRsvps && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  <Utensils className="h-3.5 w-3.5 text-amber-600" /> Catering / Menu Breakdown
                </span>
                {rsvpData && Object.keys(rsvpData.stats.mealCounts).length > 0 ? (
                  <div className="space-y-2 text-[11px]">
                    {Object.entries(rsvpData.stats.mealCounts).map(([meal, count]) => {
                      const pct =
                        confirmedSeats > 0
                          ? Math.min(100, Math.round((count / confirmedSeats) * 100))
                          : 0;
                      return (
                        <div key={meal}>
                          <div className="flex justify-between text-slate-700 mb-1 gap-2">
                            <span className="truncate">{meal}</span>
                            <span className="font-semibold shrink-0 tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-amber-600"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 pt-2">
                    Meal seat breakdowns will appear once guests RSVP.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Sub-View Switcher: RSVPs vs Open Log */}
          {showRsvps && showOpens && (
            <div className="grid grid-cols-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1">
              <button
                type="button"
                onClick={() => setSubView('rsvps')}
                className={`rounded-lg py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  subView === 'rsvps'
                    ? 'bg-[var(--color-ink)] text-[var(--color-bg)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                Guest RSVPs ({rsvpData?.rsvps.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setSubView('opens')}
                className={`rounded-lg py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  subView === 'opens'
                    ? 'bg-[var(--color-ink)] text-[var(--color-bg)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                Open Tracking ({openData?.personalizedGuests.length ?? 0} Named)
              </button>
            </div>
          )}

          {showRsvps && subView === 'rsvps' && rsvpData && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-[var(--color-muted)] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search guest, song, menu..."
                    className={`${inputCls} pl-8`}
                  />
                </div>
                {canCsv && (
                  <button
                    type="button"
                    onClick={handleExportCloudCsv}
                    disabled={rsvpData.rsvps.length === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[11px] font-medium hover:border-[var(--color-accent)] disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--color-accent)]" /> CSV
                  </button>
                )}
              </div>

              <div className="flex gap-1.5">
                {(['all', 'attending', 'declined'] as RsvpFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider border cursor-pointer ${
                      filter === f
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filteredRsvps.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center text-xs text-[var(--color-muted)]">
                  No RSVPs recorded yet for <code>{eventSlug}</code>.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredRsvps.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-[var(--color-ink)]">
                              {r.full_name}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                r.attending
                                  ? 'bg-emerald-500/15 text-emerald-800'
                                  : 'bg-stone-500/15 text-stone-700'
                              }`}
                            >
                              {r.attending ? (
                                <>
                                  <CheckCircle2 className="h-2.5 w-2.5" /> {r.guest_count}{' '}
                                  {r.guest_count === 1 ? 'Seat' : 'Seats'}
                                </>
                              ) : (
                                'Declined'
                              )}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-[var(--color-muted)] flex flex-wrap gap-x-2">
                            <span>{formatRelativeTime(r.created_at)}</span>
                            {r.phone && <span>• {r.phone}</span>}
                            {r.email && <span>• {r.email}</span>}
                          </div>
                        </div>
                        {mode === 'super-admin' && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteRsvp(r.id)}
                            className="p-1 text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                            title="Delete RSVP entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {r.attending && (r.meal_preference || r.dietary_notes || r.song_request) && (
                        <div className="flex flex-wrap gap-1.5 text-[10px] text-[var(--color-muted)]">
                          {r.meal_preference && r.meal_preference !== 'N/A' && (
                            <span className="rounded bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5">
                              {r.meal_preference}
                            </span>
                          )}
                          {r.dietary_notes && (
                            <span className="rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-amber-900">
                              Note: {r.dietary_notes}
                            </span>
                          )}
                          {r.song_request && (
                            <span className="inline-flex items-center gap-1 rounded bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5">
                              <Music className="h-2.5 w-2.5 text-[var(--color-accent)]" />{' '}
                              {r.song_request}
                            </span>
                          )}
                        </div>
                      )}

                      {r.message && (
                        <p className="rounded-lg bg-[var(--color-surface)]/80 px-2.5 py-2 text-[11px] italic text-[var(--color-ink)]">
                          &ldquo;{r.message}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {showOpens && subView === 'opens' && openData && (
            <div className="space-y-4">
              {/* Named Personalized Guest Link Tracking */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                  Personalized Guest Links Opened ({openData.personalizedGuests.length})
                </h4>
                {openData.personalizedGuests.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--color-border)] p-4 text-[11px] text-[var(--color-muted)]">
                    Share personalized links from the <strong>Share</strong> tab (e.g.{' '}
                    <code>?guest=Priya</code>) to see exactly when each guest opens their card!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {openData.personalizedGuests.map((g) => (
                      <div
                        key={g.guestName}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[var(--color-ink)]">{g.guestName}</div>
                          <div className="text-[10px] text-[var(--color-muted)] flex items-center gap-1.5 mt-0.5">
                            <DeviceIcon type={g.deviceType} />
                            <span>Last opened {formatRelativeTime(g.lastOpenedAt)}</span>
                            <span>• {Math.max(1, g.viewCount)} view(s)</span>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            g.openedEnvelope
                              ? 'bg-emerald-500/15 text-emerald-800'
                              : 'bg-sky-500/15 text-sky-800'
                          }`}
                        >
                          {g.openedEnvelope ? 'Envelope Opened' : 'Viewed Page'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Anonymous Activity Stream */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                  Recent Activity ({openData.recentEvents.length})
                </h4>
                {openData.recentEvents.length === 0 ? (
                  <p className="text-[11px] text-[var(--color-muted)]">No open activity recorded yet.</p>
                ) : (
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] divide-y divide-[var(--color-border)]/60">
                    {openData.recentEvents.slice(0, 20).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[var(--color-accent)]">
                            <DeviceIcon type={ev.device_type} />
                          </span>
                          <span className="truncate font-medium text-[var(--color-ink)]">
                            {ev.guest_name ? ev.guest_name : 'Guest visitor'}
                          </span>
                          <span className="text-[10px] text-[var(--color-muted)]">
                            {ev.event_type === 'envelope_open' ? 'unsealed envelope' : 'opened link'}
                          </span>
                        </div>
                        <span className="shrink-0 text-[10px] text-[var(--color-muted)]">
                          {formatRelativeTime(ev.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Local Browser Backup Fallback */}
      {mode === 'super-admin' && localBackupCount > 0 && onExportLocalCsv && (
        <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between text-[11px] text-[var(--color-muted)]">
          <span>This browser local backup: {localBackupCount} RSVP(s)</span>
          <button
            type="button"
            onClick={onExportLocalCsv}
            className="inline-flex items-center gap-1 font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
          >
            <Download className="h-3 w-3" /> Export Local CSV
          </button>
        </div>
      )}
    </div>
  );
}
