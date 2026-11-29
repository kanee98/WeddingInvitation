import { CalendarPlus, Clock, ExternalLink, MapPin } from 'lucide-react';
import type {
  InvitationContent,
  InvitationEventItem,
  InvitationTemplateConfig,
} from '../../types/invitation';

interface EventsTimelineProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  onSelectEventMap: (event: InvitationEventItem) => void;
}

function toCompactUtc(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '20270819T100000Z';
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function downloadEventIcs(content: InvitationContent, item: InvitationEventItem): void {
  const start = toCompactUtc(content.dateISO);
  const end = toCompactUtc(content.endDateISO);
  const title = `${content.brideName} & ${content.groomName} — ${item.label}`;
  const location = `${item.venueName}, ${item.address}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fusion Labz//Invitation Suite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${item.id}-${Date.now()}@fusionlabz.lk`,
    `DTSTAMP:${toCompactUtc(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${item.description.replace(/\n/g, '\\n')}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${content.brideName.toLowerCase()}-${content.groomName.toLowerCase()}-${item.id}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function buildGoogleCalHref(content: InvitationContent, item: InvitationEventItem): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${content.brideName} & ${content.groomName} — ${item.label}`,
    dates: `${toCompactUtc(content.dateISO)}/${toCompactUtc(content.endDateISO)}`,
    details: item.description,
    location: `${item.venueName}, ${item.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function EventsTimeline({
  template,
  content,
  onSelectEventMap,
}: EventsTimelineProps) {
  const sectionHeading =
    template.archetype === 'poruwa'
      ? 'Subha Nakath & Celebrations'
      : template.archetype === 'kovil'
        ? 'Muhurtham & Ceremonies'
        : template.archetype === 'nikah'
          ? 'Nikah & Walima Schedule'
          : template.archetype === 'church'
            ? 'Nuptial Mass & Reception'
            : template.archetype === 'military'
              ? 'Ceremonial Order of Events'
              : 'Order of Celebrations';

  return (
    <section data-reveal="section" className="relative px-5 py-8">
      <div className="text-center">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.3em]"
          style={{ color: 'var(--inv-accent)' }}
        >
          Ceremony Itinerary
        </p>
        <h3
          className="mt-1.5 text-2xl font-normal"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
        >
          {sectionHeading}
        </h3>
        <div className="my-3 flex justify-center">
          <img
            src={template.ornaments.dividerCrest}
            alt=""
            aria-hidden="true"
            className="h-5 w-36 object-contain opacity-85"
          />
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-[345px] space-y-4">
        {content.events.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border p-5 shadow-xs"
            style={{
              borderColor: 'var(--inv-border)',
              backgroundColor: 'var(--inv-surface)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-accent)',
                }}
              >
                <Clock className="h-3 w-3" />
                {item.time}
              </span>
              <span
                className="text-[10px] uppercase tracking-[0.2em]"
                style={{ color: 'var(--inv-muted)' }}
              >
                {item.date}
              </span>
            </div>

            <h4
              className="mt-3 text-lg font-medium"
              style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
            >
              {item.label}
            </h4>

            <p
              className="mt-1 text-sm font-medium"
              style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-serif)' }}
            >
              {item.venueName}
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--inv-muted)' }}
            >
              {item.address}
            </p>

            <p
              className="mt-2.5 text-xs leading-relaxed"
              style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
            >
              {item.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: 'var(--inv-border)' }}>
              <button
                type="button"
                onClick={() => onSelectEventMap(item)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition hover:opacity-85"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-ink)',
                }}
              >
                <MapPin className="h-3 w-3" style={{ color: 'var(--inv-accent)' }} />
                Directions
              </button>

              <button
                type="button"
                onClick={() => downloadEventIcs(content, item)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition hover:opacity-85"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-surface-alt)',
                  color: 'var(--inv-ink)',
                }}
              >
                <CalendarPlus className="h-3 w-3" style={{ color: 'var(--inv-accent)' }} />
                .ICS Cal
              </button>

              <a
                href={buildGoogleCalHref(content, item)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition hover:opacity-85"
                style={{
                  borderColor: 'var(--inv-border)',
                  color: 'var(--inv-muted)',
                }}
                title="Add to Google Calendar"
              >
                GCal <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
