import type { EventConfig, RsvpSubmission } from '../types/event';
import { getEventDisplayTitle } from './calendar';

/**
 * Placeholder demo numbers shipped in sample presets.
 * If the host has not replaced these with a real WhatsApp number yet,
 * we omit `phone=` so WhatsApp opens its contact selector cleanly instead
 * of failing with "This phone number isn't on WhatsApp".
 */
const DEMO_PLACEHOLDER_DIGITS = new Set([
  '94772489100',
  '94778124500',
  '390577000124',
  '390577000125',
  '12125550193',
]);

/**
 * Normalizes any phone string (e.g. "+94 77 123 4567" or "077 123 4567")
 * into international digits suitable for WhatsApp URLs.
 * Automatically upgrades 10-digit Sri Lankan local mobile numbers (`07XXXXXXXX`) to `947XXXXXXXX`.
 */
export function normalizeWhatsappNumber(raw: string): string {
  const urlWa = new URLSearchParams(window.location.search).get('wa')?.trim();
  const source = urlWa || raw.trim();
  let digits = source.replace(/[^\d]/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.length === 10 && digits.startsWith('07')) {
    digits = '94' + digits.slice(1);
  }

  if (DEMO_PLACEHOLDER_DIGITS.has(digits) && !urlWa) {
    return '';
  }
  return digits;
}

export function isDemoWhatsappNumber(raw: string): boolean {
  const digits = raw.trim().replace(/[^\d]/g, '');
  const normalized =
    digits.length === 10 && digits.startsWith('07') ? '94' + digits.slice(1) : digits;
  return !normalized || DEMO_PLACEHOLDER_DIGITS.has(normalized);
}

/**
 * Builds a clean, structured WhatsApp RSVP confirmation message ready to send in one tap.
 */
export function formatWhatsappRsvpMessage(
  config: EventConfig,
  record: RsvpSubmission
): string {
  const title = getEventDisplayTitle(config);
  const statusLine =
    record.attending === 'yes'
      ? 'Joyfully Accepts (Attending)'
      : 'Regretfully Declines';

  const lines: string[] = [
    `*RSVP CONFIRMATION — ${title}*`,
    `${config.hero.displayDate}`,
    `────────────────────`,
    `• *Guest / Family Name:* ${record.fullName}`,
    `• *Response:* ${statusLine}`,
  ];

  if (record.attending === 'yes') {
    lines.push(
      `• *Seats Reserved:* ${record.guestCount} ${
        record.guestCount === 1 ? 'Guest' : 'Guests'
      }`
    );
    if (record.mealPreference && record.mealPreference !== 'N/A') {
      lines.push(`• *Menu Selection:* ${record.mealPreference}`);
    }
    if (record.dietaryNotes) {
      lines.push(`• *Dietary Notes:* ${record.dietaryNotes}`);
    }
    if (record.songRequest) {
      lines.push(`• *Song Request:* ${record.songRequest}`);
    }
  }

  if (record.phone) {
    lines.push(`• *Contact Number:* ${record.phone}`);
  }
  if (record.email) {
    lines.push(`• *Email:* ${record.email}`);
  }
  if (record.message) {
    lines.push(`────────────────────`);
    lines.push(`*Wishes:* “${record.message}”`);
  }

  return lines.join('\n');
}

/**
 * Uses api.whatsapp.com/send which works reliably across iOS Safari, Android Chrome,
 * WhatsApp Desktop, and desktop browsers.
 */
export function buildWhatsappRsvpUrl(
  targetPhone: string,
  config: EventConfig,
  record: RsvpSubmission
): string {
  const digits = normalizeWhatsappNumber(targetPhone);
  const text = encodeURIComponent(formatWhatsappRsvpMessage(config, record));
  if (!digits) {
    return `https://api.whatsapp.com/send?text=${text}`;
  }
  return `https://api.whatsapp.com/send?phone=${digits}&text=${text}`;
}

/**
 * Opens a WhatsApp URL reliably via anchor click so popup blockers don't suppress it.
 */
export function openWhatsappUrl(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

