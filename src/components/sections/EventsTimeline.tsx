import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronDown, ExternalLink, Sparkles } from 'lucide-react';
import type {
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';

interface EventsTimelineProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  vernacular?: 'sinhala' | 'tamil' | null;
}

function toCompactUtc(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '20270819T100000Z';
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function downloadCelebrationIcs(content: InvitationContent): void {
  const start = toCompactUtc(content.dateISO);
  const end = toCompactUtc(content.endDateISO);
  const title = `${content.brideName} ${content.connector} ${content.groomName} — Wedding Celebration`;
  const location = `${content.venueSummary}, ${content.venueAddress}`;
  const summaryNotes = content.events
    .map((ev) => `${ev.time} — ${ev.label} (${ev.venueName})`)
    .join('\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fusion Labz//Invitation Suite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:celebration-${Date.now()}@fusionlabz.lk`,
    `DTSTAMP:${toCompactUtc(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${summaryNotes}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${content.brideName.toLowerCase()}-${content.groomName.toLowerCase()}-celebration.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function buildGoogleCalHref(content: InvitationContent): string {
  const details = content.events
    .map((ev) => `${ev.time}: ${ev.label} at ${ev.venueName}`)
    .join('\n');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${content.brideName} & ${content.groomName} — Wedding Celebration`,
    dates: `${toCompactUtc(content.dateISO)}/${toCompactUtc(content.endDateISO)}`,
    details,
    location: `${content.venueSummary}, ${content.venueAddress}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function EventsTimeline({
  template,
  content,
  vernacular,
}: EventsTimelineProps) {
  const [calExpanded, setCalExpanded] = useState(false);
  const isMandala = template.layout === 'mandala-lotus';
  const isDark = template.palette.mode === 'dark';

  const sectionEyebrow =
    vernacular === 'sinhala'
      ? 'EVENT DETAILS'
      : vernacular === 'tamil'
        ? 'MUHURTHAM SCHEDULE'
        : 'The Celebration';

  const sectionHeading =
    vernacular === 'sinhala'
      ? 'උත්සව විස්තර'
      : vernacular === 'tamil'
        ? 'சுப முகூர்த்த நிகழ்வுகள்'
        : template.archetype === 'poruwa'
          ? 'Subha Nakath & Celebrations'
          : template.archetype === 'kovil'
            ? 'Muhurtham & Ceremonies'
            : template.archetype === 'nikah'
              ? 'Nikah & Walima'
              : template.archetype === 'church'
                ? 'Nuptial Mass & Reception'
                : template.archetype === 'military'
                  ? 'Ceremonial Order of Events'
                  : 'Order of Celebrations';

  return (
    <section id="schedule" data-reveal="section" className="relative px-5 py-9">
      <div className="text-center">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.32em]"
          style={{ color: 'var(--inv-accent)' }}
        >
          {sectionEyebrow}
        </p>
        <h3
          className="mt-1.5 text-2xl font-normal"
          style={{
            color: 'var(--inv-ink)',
            fontFamily: vernacular
              ? "'Noto Serif Sinhala', 'Noto Serif Tamil', Georgia, serif"
              : 'var(--font-display)',
          }}
        >
          {sectionHeading}
        </h3>
        <div className="my-3.5 flex justify-center">
          <img
            src={template.ornaments.dividerCrest}
            alt=""
            aria-hidden="true"
            className="h-6 w-40 object-contain opacity-90"
          />
        </div>
      </div>

      {/* Mandala Lotus Sanctuary Arch Card (Matches Screenshot 3!) */}
      {isMandala ? (
        <div
          className="relative mx-auto mt-8 max-w-[350px] rounded-t-[165px] rounded-b-2xl border px-6 pt-14 pb-8 text-center shadow-xs"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
          }}
        >
          {/* Crowned Circular Gold Medallion */}
          <div
            className="absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full shadow-md"
            style={{
              backgroundColor: template.palette.accent,
              color: '#FFFDF8',
            }}
          >
            <Sparkles className="h-6 w-6" />
          </div>

          <p
            className="text-base font-semibold leading-snug"
            style={{
              color: 'var(--inv-accent)',
              fontFamily: vernacular ? "'Noto Serif Sinhala', serif" : 'var(--font-display)',
            }}
          >
            {vernacular === 'sinhala'
              ? 'මංගල උත්සවය සහ පෝරුවේ චාරිත්‍රය'
              : `${content.brideName} & ${content.groomName}`}
          </p>

          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
          >
            {content.venueSummary}
            <br />
            <span className="text-xs" style={{ color: 'var(--inv-muted)' }}>
              {content.venueAddress}
            </span>
          </p>

          <div
            className="mx-auto my-4 h-px w-12"
            style={{ backgroundColor: template.palette.accent }}
          />

          <div className="space-y-3">
            {content.events.map((item) => (
              <div key={item.id}>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--inv-ink)' }}
                >
                  {item.label} ·{' '}
                  <span style={{ color: 'var(--inv-accent)' }}>{item.time}</span>
                </p>
                {item.description && (
                  <p
                    className="mt-0.5 text-xs leading-relaxed"
                    style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
                  >
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Clean, Button-Free Editorial Itinerary Cards for All Other Suites */
        <div className="mx-auto mt-5 max-w-[345px] space-y-3.5">
          {content.events.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border px-5 py-4 text-center shadow-2xs"
              style={{
                borderColor: 'var(--inv-border)',
                backgroundColor: 'var(--inv-surface)',
              }}
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: 'var(--inv-accent)' }}
              >
                {item.time}
              </p>

              <h4
                className="mt-1.5 text-lg font-normal"
                style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
              >
                {item.label}
              </h4>

              <p
                className="mt-1 text-xs font-medium"
                style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
              >
                {item.venueName}
              </p>

              {item.description && (
                <p
                  className="mx-auto mt-2 max-w-[280px] text-xs leading-relaxed opacity-85"
                  style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
                >
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Single Sleek Expandable "Save it to your calendar" Card (Matches Screenshot 3 & Rose Getaway!) */}
      <div
        className="mx-auto mt-5 max-w-[345px] overflow-hidden rounded-2xl border shadow-2xs"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <button
          type="button"
          onClick={() => setCalExpanded((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: template.palette.accent,
                color: isDark ? '#121318' : '#FFFDF9',
              }}
            >
              <Calendar className="h-4 w-4" />
            </span>
            <div>
              <p
                className="text-sm font-medium"
                style={{
                  color: 'var(--inv-ink)',
                  fontFamily: vernacular
                    ? "'Noto Serif Sinhala', 'Noto Serif Tamil', serif"
                    : 'var(--font-serif)',
                }}
              >
                {vernacular === 'sinhala'
                  ? 'දිනය සුරකින්න'
                  : vernacular === 'tamil'
                    ? 'நாள்காட்டியில் சேமிக்கவும்'
                    : 'Save it to your calendar'}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--inv-muted)' }}>
                {vernacular === 'sinhala'
                  ? 'ඔබගේ දින දර්ශනයට එක් කරන්න'
                  : 'Google, Apple or Outlook'}
              </p>
            </div>
          </div>

          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
              calExpanded ? 'rotate-180' : ''
            }`}
            style={{ color: 'var(--inv-muted)' }}
          />
        </button>

        <AnimatePresence initial={false}>
          {calExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t px-4 py-3"
              style={{ borderColor: 'var(--inv-border)' }}
            >
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={buildGoogleCalHref(content)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition hover:opacity-85"
                  style={{
                    borderColor: 'var(--inv-border)',
                    backgroundColor: 'var(--inv-surface-alt)',
                    color: 'var(--inv-ink)',
                  }}
                >
                  Google Calendar <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => downloadCelebrationIcs(content)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition hover:opacity-85 cursor-pointer"
                  style={{
                    borderColor: 'var(--inv-border)',
                    backgroundColor: 'var(--inv-surface-alt)',
                    color: 'var(--inv-ink)',
                  }}
                >
                  Apple / Outlook (.ics)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
