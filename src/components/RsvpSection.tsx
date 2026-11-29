import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, Check, MessageCircle, Music, Phone, Users, Utensils } from 'lucide-react';
import type { EventConfig, RsvpSubmission } from '../types/event';
import { downloadIcsFile } from '../utils/calendar';
import { buildWhatsappRsvpUrl, openWhatsappUrl } from '../utils/whatsappRsvp';
import { submitCloudRsvp } from '../utils/supabaseClient';
import { BotanicalDivider } from './Ornament';

interface RsvpSectionProps {
  config: EventConfig;
  guestName: string;
  slug?: string;
}

export const RSVP_STORAGE_KEY = 'invitation_studio_rsvps_v2';

export function loadSavedRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

export function RsvpSection({ config, guestName, slug = 'main' }: RsvpSectionProps) {
  const [fullName, setFullName] = useState(guestName);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guestCount, setGuestCount] = useState(1);
  const [mealPreference, setMealPreference] = useState(config.rsvp.mealOptions[0] ?? '');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [message, setMessage] = useState('');
  const [selectedSide, setSelectedSide] = useState<'primary' | 'secondary'>('primary');

  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<RsvpSubmission | null>(null);
  const [whatsappHref, setWhatsappHref] = useState('');

  const hasSecondaryWhatsapp = Boolean(config.rsvp.secondaryWhatsappNumber?.trim());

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Kindly enter your full name as it should appear on your place card.');
      return;
    }

    const record: RsvpSubmission = {
      id: `rsvp-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      attending,
      guestCount: attending === 'yes' ? guestCount : 0,
      mealPreference: attending === 'yes' ? mealPreference : 'N/A',
      dietaryNotes: attending === 'yes' ? dietaryNotes.trim() : '',
      songRequest: attending === 'yes' ? songRequest.trim() : '',
      message: message.trim(),
    };

    const targetNumber =
      selectedSide === 'secondary' && hasSecondaryWhatsapp
        ? config.rsvp.secondaryWhatsappNumber!
        : config.rsvp.whatsappNumber;

    const waUrl = buildWhatsappRsvpUrl(targetNumber, config, record);
    setWhatsappHref(waUrl);

    // Save to Supabase cloud dashboard + browser backup
    void submitCloudRsvp(slug, record, selectedSide);
    const previous = loadSavedRsvps();
    try {
      window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify([record, ...previous]));
    } catch {
      // Ignore quota limits
    }

    setSubmittedRecord(record);
    openWhatsappUrl(waUrl);
  };

  const inputStyle =
    'w-full border-b border-[var(--color-border)] bg-transparent px-1 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/50 focus:border-[var(--color-accent)] focus:outline-none transition-colors';

  return (
    <section
      id="rsvp"
      className="py-24 sm:py-36 px-4 sm:px-6 bg-[var(--color-surface-alt)]/65 border-t border-[var(--color-border)] paper-grain"
    >
      <div className="mx-auto max-w-2xl">
        {/* Authentic Letterpress Reply Card */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="stationery-card rounded-3xl px-5 py-10 @sm:px-14 @sm:py-16"
        >
          {/* Reply Card Heading */}
          <div className="text-center">
            <p className="text-[11px] tracking-[0.36em] uppercase text-[var(--color-accent)]">
              {config.rsvp.eyebrow}
            </p>
            <h2 className="mt-3 font-serif-display text-3xl @sm:text-6xl font-light text-[var(--color-ink)]">
              {config.rsvp.title}
            </h2>
            <BotanicalDivider className="my-5" />
            <p className="font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)]">
              {config.rsvp.subtitle}
            </p>
            <p className="mt-2 text-[10px] tracking-[0.28em] uppercase text-[var(--color-accent)]">
              The favor of a reply is requested by {config.rsvp.deadline}
            </p>
          </div>

          {submittedRecord ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 pt-8 border-t border-[var(--color-border)] text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/50 text-[var(--color-accent)]">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)]">
                {submittedRecord.attending === 'yes'
                  ? `With Joy, ${submittedRecord.fullName}`
                  : `With Warmest Gratitude, ${submittedRecord.fullName}`}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
                Your response has been saved for the hosts, and WhatsApp has opened with your formatted RSVP message—tap <strong>Send</strong> in WhatsApp if you&apos;d also like to message them directly!
              </p>

              {/* Keepsake Summary */}
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/80 p-5 text-left text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="uppercase tracking-[0.16em] text-[var(--color-muted)]">
                    Response
                  </span>
                  <span className="font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    {submittedRecord.attending === 'yes'
                      ? 'Joyfully Accepts'
                      : 'Regretfully Declines'}
                  </span>
                </div>
                {submittedRecord.attending === 'yes' && (
                  <>
                    <div className="flex justify-between">
                      <span className="uppercase tracking-[0.16em] text-[var(--color-muted)]">
                        Seats Reserved
                      </span>
                      <span className="font-medium text-[var(--color-ink)]">
                        {submittedRecord.guestCount}{' '}
                        {submittedRecord.guestCount === 1 ? 'Guest' : 'Guests'}
                      </span>
                    </div>
                    {submittedRecord.mealPreference && submittedRecord.mealPreference !== 'N/A' && (
                      <div className="flex justify-between gap-4">
                        <span className="uppercase tracking-[0.16em] text-[var(--color-muted)]">
                          Menu
                        </span>
                        <span className="font-medium text-right text-[var(--color-ink)]">
                          {submittedRecord.mealPreference}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1f6f43] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white hover:brightness-110 transition-all shadow-md"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                )}
                {submittedRecord.attending === 'yes' && (
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(config)}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Add to Calendar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="inline-flex items-center rounded-full border border-[var(--color-border)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  Update Response
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-10 space-y-7" noValidate>
              {/* Tactile Acceptance Choice */}
              <div className="grid grid-cols-1 @sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setAttending('yes')}
                  className={`rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                    attending === 'yes'
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/45 shadow-xs'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 hover:border-[var(--color-accent)]/50'
                  }`}
                >
                  <div className="font-serif-display text-2xl font-light text-[var(--color-ink)]">
                    Joyfully Accepts
                  </div>
                  <div className="mt-0.5 text-[11px] tracking-[0.12em] uppercase text-[var(--color-muted)]">
                    Will attend in celebration
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setAttending('no')}
                  className={`rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                    attending === 'no'
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/45 shadow-xs'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 hover:border-[var(--color-accent)]/50'
                  }`}
                >
                  <div className="font-serif-display text-2xl font-light text-[var(--color-ink)]">
                    Regretfully Declines
                  </div>
                  <div className="mt-0.5 text-[11px] tracking-[0.12em] uppercase text-[var(--color-muted)]">
                    Sending warmest wishes
                  </div>
                </button>
              </div>

              {/* Guest Identity Lines (Classic Stationery Underline Inputs) */}
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                  >
                    Guest / Family Name *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Mr. & Mrs. Bandara & Family"
                    className={inputStyle}
                  />
                </div>

                <div className="grid grid-cols-1 @sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="rsvp-email"
                      className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="rsvp-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className={inputStyle}
                    />
                  </div>

                  {config.rsvp.askPhone && (
                    <div>
                      <label
                        htmlFor="rsvp-phone"
                        className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                      >
                        <Phone className="h-3 w-3 text-[var(--color-accent)]" />
                        Phone / WhatsApp (Optional)
                      </label>
                      <input
                        id="rsvp-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className={inputStyle}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Attending Specifics */}
              {attending === 'yes' && (
                <div className="space-y-6 pt-1">
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="rsvp-guests"
                        className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                      >
                        <Users className="h-3 w-3 text-[var(--color-accent)]" />
                        Number Attending
                      </label>
                      <select
                        id="rsvp-guests"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className={`${inputStyle} bg-[var(--color-surface)]`}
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
                          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                        >
                          <Utensils className="h-3 w-3 text-[var(--color-accent)]" />
                          Menu Preference
                        </label>
                        <select
                          id="rsvp-meal"
                          value={mealPreference}
                          onChange={(e) => setMealPreference(e.target.value)}
                          className={`${inputStyle} bg-[var(--color-surface)]`}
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

                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="rsvp-dietary"
                        className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                      >
                        Dietary Notes or Allergies
                      </label>
                      <input
                        id="rsvp-dietary"
                        type="text"
                        value={dietaryNotes}
                        onChange={(e) => setDietaryNotes(e.target.value)}
                        placeholder="Optional"
                        className={inputStyle}
                      />
                    </div>

                    {config.rsvp.askSongRequest && (
                      <div>
                        <label
                          htmlFor="rsvp-song"
                          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                        >
                          <Music className="h-3 w-3 text-[var(--color-accent)]" />
                          A Song That Brings You to the Floor
                        </label>
                        <input
                          id="rsvp-song"
                          type="text"
                          value={songRequest}
                          onChange={(e) => setSongRequest(e.target.value)}
                          placeholder="Artist — Song Title"
                          className={inputStyle}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Personal Wish */}
              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]"
                >
                  Personal Wishes for {config.hero.primaryName}
                  {config.hero.secondaryName ? ` & ${config.hero.secondaryName}` : ''}
                </label>
                <textarea
                  id="rsvp-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Leave a warm note or blessing..."
                  className={`${inputStyle} resize-none`}
                />
              </div>

              {/* Optional Dual Family WhatsApp Selector */}
              {hasSecondaryWhatsapp && (
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)] mb-2.5 text-center">
                    Send WhatsApp Confirmation To
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedSide('primary')}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        selectedSide === 'primary'
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 text-[var(--color-muted)]'
                      }`}
                    >
                      {config.rsvp.whatsappHostLabel || 'Bride’s Family'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSide('secondary')}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        selectedSide === 'secondary'
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 text-[var(--color-muted)]'
                      }`}
                    >
                      {config.rsvp.secondaryWhatsappLabel || 'Groom’s Family'}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-600 dark:text-red-400 text-center">
                  {error}
                </p>
              )}

              <div className="pt-4 text-center space-y-2.5">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--color-ink)] px-10 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-bg)] transition-all hover:bg-[#1f6f43] hover:text-white cursor-pointer shadow-lg"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send RSVP via WhatsApp
                </button>
                <p className="text-[11px] text-[var(--color-muted)]">
                  Opens WhatsApp with your details neatly formatted — ready to send in one tap.
                </p>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
