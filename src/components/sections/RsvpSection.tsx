import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Check, MessageCircle, Minus, Plus, Send, Sparkles } from 'lucide-react';
import type { RsvpSubmission } from '../../types/event';
import type {
  GuestContext,
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';
import { submitCloudRsvp } from '../../utils/supabaseClient';

export const RSVP_STORAGE_KEY = 'invitation_studio_rsvps_v2';

export function loadSavedRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

interface RsvpSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  guest: GuestContext;
  slug?: string;
  compact?: boolean;
}

function buildWhatsappConfirmationHref(
  phoneRaw: string,
  content: InvitationContent,
  record: RsvpSubmission
): string {
  const digits = phoneRaw.replace(/[^\d]/g, '');
  const statusLine =
    record.attending === 'yes'
      ? `Joyfully Attending (${record.guestCount} ${record.guestCount === 1 ? 'Guest' : 'Guests'})`
      : 'Regretfully Unable to Attend';
  const lines = [
    `*RSVP — ${content.brideName} & ${content.groomName}*`,
    `Guest: ${record.fullName}`,
    `Response: ${statusLine}`,
    record.attending === 'yes' && record.mealPreference ? `Meal: ${record.mealPreference}` : '',
    record.dietaryNotes ? `Dietary: ${record.dietaryNotes}` : '',
    record.message ? `Blessing: "${record.message}"` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines)}`;
}

export function RsvpSection({
  template,
  content,
  guest,
  slug = 'main',
  compact = false,
}: RsvpSectionProps) {
  const [fullName, setFullName] = useState(
    guest.hasExplicitGuest ? guest.name : ''
  );
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guestCount, setGuestCount] = useState(guest.seats || 2);
  const [mealPreference, setMealPreference] = useState(content.mealOptions[0] ?? '');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<RsvpSubmission | null>(null);

  useEffect(() => {
    if (guest.hasExplicitGuest && !fullName) {
      setFullName(guest.name);
    }
  }, [guest.hasExplicitGuest, guest.name, fullName]);

  useEffect(() => {
    if (!content.mealOptions.includes(mealPreference)) {
      setMealPreference(content.mealOptions[0] ?? '');
    }
  }, [content.mealOptions, mealPreference]);

  const isDark = template.palette.mode === 'dark';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedName = fullName.trim() || (guest.hasExplicitGuest ? guest.name : '');
    if (!trimmedName) {
      setError('Kindly enter your full name so we may reserve your place card.');
      return;
    }

    const record: RsvpSubmission = {
      id: `rsvp-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      fullName: trimmedName,
      email: '',
      phone: phone.trim(),
      attending,
      guestCount: attending === 'yes' ? guestCount : 0,
      mealPreference: attending === 'yes' ? mealPreference : 'N/A',
      dietaryNotes: attending === 'yes' ? dietaryNotes.trim() : '',
      songRequest: '',
      message: message.trim(),
    };

    void submitCloudRsvp(slug, record, 'primary');
    const previous = loadSavedRsvps();
    try {
      window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify([record, ...previous]));
    } catch {
      // Ignore storage quota limits
    }
    setSubmitted(record);
  };

  return (
    <section
      id={compact ? undefined : 'rsvp'}
      data-reveal={compact ? undefined : 'section'}
      className={compact ? 'px-1 py-2' : 'relative px-5 py-9'}
    >
      <div
        className="mx-auto max-w-[345px] rounded-2xl border p-5 shadow-sm"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <div className="text-center">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: 'var(--inv-accent)' }}
          >
            Répondez S&apos;il Vous Plaît
          </p>
          <h3
            className="mt-1.5 text-2xl font-normal"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
          >
            Kindly Respond
          </h3>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
          >
            Please confirm your attendance on or before{' '}
            <span style={{ color: 'var(--inv-accent)' }}>{content.rsvpDeadline}</span>
          </p>
        </div>

        {submitted ? (
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="mt-5 rounded-2xl border p-4 text-center"
            style={{
              borderColor: template.palette.accent,
              backgroundColor: 'var(--inv-surface-alt)',
            }}
          >
            <div
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: template.palette.accent,
                color: isDark ? '#121318' : '#FFFDF9',
              }}
            >
              <Check className="h-5 w-5" />
            </div>
            <h4
              className="mt-2.5 text-lg"
              style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
            >
              Thank You, {submitted.fullName}
            </h4>
            <p
              className="mt-1 text-xs leading-relaxed"
              style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
            >
              {submitted.attending === 'yes'
                ? `Your RSVP for ${submitted.guestCount} ${
                    submitted.guestCount === 1 ? 'guest' : 'guests'
                  } has been recorded.`
                : 'Your warm wishes have been noted. We will miss celebrating with you.'}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <a
                href={buildWhatsappConfirmationHref(content.whatsappNumber, content, submitted)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  backgroundColor: template.palette.accent,
                  color: isDark ? '#121318' : '#FFFDF9',
                }}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Send WhatsApp Copy
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="text-[10px] font-semibold uppercase tracking-[0.18em] underline opacity-75 hover:opacity-100"
                style={{ color: 'var(--inv-muted)' }}
              >
                Update Response
              </button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 text-left">
            {/* Attendance Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAttending('yes')}
                className="rounded-xl border px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] transition"
                style={{
                  borderColor:
                    attending === 'yes' ? template.palette.accent : 'var(--inv-border)',
                  backgroundColor:
                    attending === 'yes' ? template.palette.accent : 'var(--inv-surface-alt)',
                  color:
                    attending === 'yes'
                      ? isDark
                        ? '#121318'
                        : '#FFFDF9'
                      : 'var(--inv-ink)',
                }}
              >
                Joyfully Accept
              </button>
              <button
                type="button"
                onClick={() => setAttending('no')}
                className="rounded-xl border px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] transition"
                style={{
                  borderColor:
                    attending === 'no' ? template.palette.accent : 'var(--inv-border)',
                  backgroundColor:
                    attending === 'no' ? template.palette.accent : 'var(--inv-surface-alt)',
                  color:
                    attending === 'no'
                      ? isDark
                        ? '#121318'
                        : '#FFFDF9'
                      : 'var(--inv-ink)',
                }}
              >
                Regretfully Decline
              </button>
            </div>

            {/* Guest Name */}
            <div>
              <label
                className="block text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--inv-muted)' }}
              >
                Guest / Family Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={guest.name || 'Mr. & Mrs. Silva'}
                className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-ink)',
                }}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                className="block text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--inv-muted)' }}
              >
                WhatsApp / Contact Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-ink)',
                }}
              />
            </div>

            {attending === 'yes' && (
              <>
                {/* Seat Stepper */}
                <div
                  className="flex items-center justify-between rounded-xl border px-3.5 py-2.5"
                  style={{
                    borderColor: 'var(--inv-border)',
                    backgroundColor: 'var(--inv-surface-alt)',
                  }}
                >
                  <span
                    className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: 'var(--inv-ink)' }}
                  >
                    Number of Guests
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                      aria-label="Decrease guests"
                      className="flex h-7 w-7 items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span
                      className="w-5 text-center text-sm font-semibold tabular-nums"
                      style={{ color: 'var(--inv-accent)' }}
                    >
                      {guestCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.min(10, c + 1))}
                      aria-label="Increase guests"
                      className="flex h-7 w-7 items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Meal Options */}
                {content.mealOptions.length > 0 && (
                  <div>
                    <label
                      className="block text-[10px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: 'var(--inv-muted)' }}
                    >
                      Dining Preference
                    </label>
                    <select
                      value={mealPreference}
                      onChange={(e) => setMealPreference(e.target.value)}
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
                      style={{
                        borderColor: 'var(--inv-border)',
                        backgroundColor: 'var(--inv-surface-alt)',
                        color: 'var(--inv-ink)',
                      }}
                    >
                      {content.mealOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Dietary */}
                <div>
                  <label
                    className="block text-[10px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: 'var(--inv-muted)' }}
                  >
                    Dietary Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="Allergies, halal, vegetarian, child seat..."
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
                    style={{
                      borderColor: 'var(--inv-border)',
                      backgroundColor: 'var(--inv-surface-alt)',
                      color: 'var(--inv-ink)',
                    }}
                  />
                </div>
              </>
            )}

            {/* Wishes */}
            <div>
              <label
                className="block text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--inv-muted)' }}
              >
                Blessings &amp; Wishes for the Couple
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a warm note..."
                className="mt-1 w-full resize-none rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-ink)',
                }}
              />
            </div>

            {error && (
              <p className="text-center text-xs font-medium text-red-500">{error}</p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] shadow-sm transition hover:opacity-95"
              style={{
                backgroundColor: template.palette.accent,
                color: isDark ? '#121318' : '#FFFDF9',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Confirm RSVP
              <Send className="h-3 w-3" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
