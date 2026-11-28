import type { EventConfig } from '../types/event';

function formatIcsDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function getEventDisplayTitle(config: EventConfig): string {
  if (config.hero.secondaryName.trim()) {
    return `${config.hero.primaryName} ${config.hero.connector || '&'} ${config.hero.secondaryName}`.trim();
  }
  return config.hero.primaryName;
}

export function buildGoogleCalendarUrl(config: EventConfig): string {
  const start = formatIcsDate(config.hero.dateISO);
  const end = formatIcsDate(config.hero.endDateISO);
  const title = config.meta.pageTitle || getEventDisplayTitle(config);
  const location = `${config.venue.name}, ${config.venue.addressLine1}, ${config.venue.addressLine2}`;
  const details = `${config.hero.subtitle}\n\nVenue: ${config.venue.name}\n${config.venue.description}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(config: EventConfig): void {
  const start = formatIcsDate(config.hero.dateISO);
  const end = formatIcsDate(config.hero.endDateISO);
  const now = formatIcsDate(new Date().toISOString());
  const title = config.meta.pageTitle || getEventDisplayTitle(config);
  const location = `${config.venue.name}, ${config.venue.addressLine1}, ${config.venue.addressLine2}`;
  const description = `${config.hero.subtitle} — ${config.venue.name}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Invitation Studio//Event Template//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@invitation-studio`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  link.href = url;
  link.download = `${slug || 'invitation'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

