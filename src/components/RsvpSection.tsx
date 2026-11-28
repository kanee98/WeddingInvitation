import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Music,
  Send,
  Users,
  Utensils,
} from 'lucide-react';
import type { EventConfig, RsvpSubmission } from '../types/event';
import { downloadTextFile } from '../utils/configExport';

interface RsvpSectionProps {
  config: EventConfig;
  guestName: string;
}

const RSVP_STORAGE_KEY = 'invitation_studio_rsvps_v1';

function loadSavedRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

export function RsvpSection({ config, guestName }: RsvpSectionProps) {
  const [fullName, setFullName] = useState(guestName);
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guestCount, setGuestCount] = useState(1);
  const [mealPreference, setMealPreference] = useState(config.rsvp.mealOptions[0] ?? '');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<RsvpSubmission | null>(null);
  const [savedRsvps, setSavedRsvps] = useState<RsvpSubmission[]>(loadSavedRsvps);
  const [showGuestLog, setShowGuestLog] = useState(false);

  useEffect(() => {
    if (guestName && !fullName) {
      setFullName(guestName);
    }
  }, [guestName, fullName]);

  useEffect(() => {
    if (!config.rsvp.mealOptions.includes(mealPreference)) {
      setMealPreference(config.rsvp.mealOptions[0] ?? '');
    }
  }, [config.rsvp.mealOptions, mealPreference]);

  if (!config.rsvp.enabled) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address so we can send event updates.');
      return;
    }

    setSubmitting(true);

    const record: RsvpSubmission = {
      id: `rsvp-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      attending,
      guestCount: attending === 'yes' ? guestCount : 0,
      mealPreference: attending === 'yes' ? mealPreference : 'N/A',
      dietaryNotes: attending === 'yes' ? dietaryNotes.trim() : '',
      songRequest: attending === 'yes' ? songRequest.trim() : '',
      message: message.trim(),
    };

    try {
      // Optional Webhook / Formspree endpoint integration
      if (config.rsvp.webhookUrl.trim()) {
        const response = await fetch(config.rsvp.webhookUrl.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            event: config.meta.pageTitle,
            eventType: config.eventType,
            ...record,
          }),
        });

        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
      }

      // Always store locally for instant confirmation & host CSV export
      const nextList = [record, ...savedRsvps];
      setSavedRsvps(nextList);
      try {
        window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage quota errors
      }
      setSubmittedRecord(record);
    } catch {
      setError(
        'Could not reach the configured RSVP webhook endpoint. Please check the URL or try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Submitted At',
      'Name',
      'Email',
      'Attending',
      'Guests',
      'Meal Preference',
      'Dietary Notes',
      'Song Request',
      'Message',
    ];
    const rows = savedRsvps.map((r) => [
      r.submittedAt,
      r.fullName,
      r.email,
      r.attending,
      String(r.guestCount),
      r.mealPreference,
      r.dietaryNotes,
      r.songRequest,
      r.message,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadTextFile('rsvp-guest-list.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <section
      id="rsvp"
      className="py-24 sm:py-32 px-6 bg-[var(--color-surface-alt)]/65 border-t border-[var(--color-border)] paper-grain"
    >
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-[var(--color-accent)]">
            {config.rsvp.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
            {config.rsvp.title}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--color-muted)]">
            {config.rsvp.subtitle}
          </p>
          <p className="mt-2 text-xs tracking-[0.2em] uppercase text-[var(--color-accent)]">
            Kindly reply by {config.rsvp.deadline}
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75 }}
          className="mt-12 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 sm:p-11 shadow-[0_24px_65px_-28px_rgba(0,0,0,0.2)]"
        >
          {submittedRecord ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-serif-display text-3xl font-light text-[var(--color-ink)]">
                {submittedRecord.attending === 'yes'
                  ? `We Can't Wait to Celebrate, ${submittedRecord.fullName}!`
                  : `Thank You for Letting Us Know, ${submittedRecord.fullName}`}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
                {config.rsvp.confirmationMessage}
              </p>

              {/* Mini Receipt */}
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/70 p-5 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Status</span>
                  <span className="font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    {submittedRecord.attending === 'yes' ? 'Joyfully Attending' : 'Regretfully Declining'}
                  </span>
                </div>
                {submittedRecord.attending === 'yes' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-[var(--color-muted)]">Party Size</span>
                      <span className="font-medium text-[var(--color-ink)]">
                        {submittedRecord.guestCount} {submittedRecord.guestCount === 1 ? 'Guest' : 'Guests'}
                      </span>
                    </div>
                    {submittedRecord.mealPreference && (
                      <div className="flex justify-between gap-4">
                        <span className="text-[var(--color-muted)]">Entrée</span>
                        <span className="font-medium text-right text-[var(--color-ink)]">
                          {submittedRecord.mealPreference}
                        </span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Email</span>
                  <span className="font-medium text-[var(--color-ink)]">{submittedRecord.email}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="mt-8 inline-flex items-center rounded-full border border-[var(--color-border)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
              >
                Submit Another Response
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Attendance Choice Cards */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-muted)] mb-3">
                  Will you be joining us?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setAttending('yes')}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      attending === 'yes'
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 ring-1 ring-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)]/50'
                    }`}
                  >
                    <div className="font-serif-display text-xl font-medium text-[var(--color-ink)]">
                      Joyfully Accepts
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--color-muted)]">
                      Count me in for the celebration
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttending('no')}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      attending === 'no'
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 ring-1 ring-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)]/50'
                    }`}
                  >
                    <div className="font-serif-display text-xl font-medium text-[var(--color-ink)]">
                      Regretfully Declines
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--color-muted)]">
                      Celebrating with you from afar
                    </div>
                  </button>
                </div>
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jordan & Taylor Avery"
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rsvp-email"
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Conditional Attending Details */}
              {attending === 'yes' && (
                <div className="space-y-5 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="rsvp-guests"
                        className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                      >
                        <Users className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        Number of Guests
                      </label>
                      <select
                        id="rsvp-guests"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
                      >
                        {Array.from({ length: config.rsvp.maxGuestsPerParty }, (_, i) => i + 1).map(
                          (count) => (
                            <option key={count} value={count}>
                              {count} {count === 1 ? 'Guest' : 'Guests'}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    {config.rsvp.mealOptions.length > 0 && (
                      <div>
                        <label
                          htmlFor="rsvp-meal"
                          className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                        >
                          <Utensils className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          Entrée Selection
                        </label>
                        <select
                          id="rsvp-meal"
                          value={mealPreference}
                          onChange={(e) => setMealPreference(e.target.value)}
                          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
                        >
                          {config.rsvp.mealOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="rsvp-dietary"
                        className="block text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                      >
                        Dietary Restrictions / Allergies
                      </label>
                      <input
                        id="rsvp-dietary"
                        type="text"
                        value={dietaryNotes}
                        onChange={(e) => setDietaryNotes(e.target.value)}
                        placeholder="Gluten-free, nut allergy, etc."
                        className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-accent)] focus:outline-none"
                      />
                    </div>

                    {config.rsvp.askSongRequest && (
                      <div>
                        <label
                          htmlFor="rsvp-song"
                          className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                        >
                          <Music className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          Dance Floor Song Request
                        </label>
                        <input
                          id="rsvp-song"
                          type="text"
                          value={songRequest}
                          onChange={(e) => setSongRequest(e.target.value)}
                          placeholder="Artist — Track Title"
                          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-accent)] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Note to Hosts */}
              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2"
                >
                  Note to the {config.eventType === 'wedding' ? 'Couple' : 'Host'} (Optional)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a warm wish, toast, or travel note..."
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-accent)] focus:outline-none resize-none"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <p className="text-[11px] text-[var(--color-muted)]">
                  {config.rsvp.webhookUrl
                    ? 'Connected to live RSVP webhook endpoint.'
                    : 'Demo mode: saved locally in browser (connect Formspree or any webhook in Customizer).'}
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-ink)] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-bg)] transition-all hover:bg-[var(--color-accent)] hover:text-white disabled:opacity-60 cursor-pointer shadow-md"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Sending...' : 'Send RSVP'}
                </button>
              </div>
            </form>
          )}
        </motion.div>

        {/* Host Local RSVP Log Drawer Toggle */}
        {savedRsvps.length > 0 && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowGuestLog((s) => !s)}
              className="inline-flex items-center gap-2 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
            >
              <ClipboardList className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span>
                {showGuestLog ? 'Hide' : 'View'} local RSVP responses ({savedRsvps.length})
              </span>
            </button>

            {showGuestLog && (
              <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    Recorded Responses (This Browser)
                  </span>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3.5 py-1.5 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    Export CSV
                  </button>
                </div>
                <div className="divide-y divide-[var(--color-border)] max-h-60 overflow-y-auto">
                  {savedRsvps.map((r) => (
                    <div key={r.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <span className="font-medium text-[var(--color-ink)]">{r.fullName}</span>
                        <span className="text-[var(--color-muted)]"> · {r.email}</span>
                        {r.attending === 'yes' && (
                          <div className="text-[11px] text-[var(--color-muted)]">
                            {r.guestCount} guest(s) · {r.mealPreference}
                          </div>
                        )}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          r.attending === 'yes'
                            ? 'bg-emerald-500/15 text-emerald-700'
                            : 'bg-neutral-500/15 text-[var(--color-muted)]'
                        }`}
                      >
                        {r.attending === 'yes' ? 'Attending' : 'Declined'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

