import type { CSSProperties } from 'react';
import type { GuestContext, InvitationTemplateConfig } from '../types/invitation';

export function buildTemplateCssVars(template: InvitationTemplateConfig): CSSProperties {
  const { palette, typography } = template;
  const borderAlpha = palette.mode === 'dark' ? 'rgba(246, 234, 204, 0.22)' : 'rgba(62, 46, 30, 0.16)';

  return {
    '--inv-backdrop': palette.backdrop,
    '--inv-canvas': palette.canvas,
    '--inv-surface': palette.surface,
    '--inv-surface-alt': palette.surfaceAlt,
    '--inv-ink': palette.ink,
    '--inv-muted': palette.muted,
    '--inv-accent': palette.accent,
    '--inv-foil-light': palette.foilLight,
    '--inv-envelope': palette.envelope,
    '--inv-envelope-flap': palette.envelopeFlap,
    '--inv-seal': palette.seal,
    '--inv-border': borderAlpha,
    '--font-display': typography.display,
    '--font-script': typography.script,
    '--font-serif': typography.serif,
    '--font-sans': typography.sans,
    '--font-mono': typography.mono ?? "'IBM Plex Mono', monospace",
    // Keep legacy vars synced for shared drawers/modals
    '--color-bg': palette.canvas,
    '--color-surface': palette.surface,
    '--color-surface-alt': palette.surfaceAlt,
    '--color-ink': palette.ink,
    '--color-muted': palette.muted,
    '--color-accent': palette.accent,
    '--color-accent-soft': `color-mix(in srgb, ${palette.accent} 16%, ${palette.surface})`,
    '--color-border': borderAlpha,
    '--color-envelope': palette.envelope,
    '--color-envelope-flap': palette.envelopeFlap,
    '--color-seal': palette.seal,
  } as CSSProperties;
}

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length < 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.44;
}

export function parseGuestFromUrl(fallbackName = 'Honoured Guest'): GuestContext {
  if (typeof window === 'undefined') {
    return { name: fallbackName, seats: 2, hasExplicitGuest: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('guest')?.replace(/\+/g, ' ').trim();
  const rawSeats = Number.parseInt(params.get('seats') ?? '', 10);
  const seats = Number.isFinite(rawSeats) && rawSeats >= 1 && rawSeats <= 12 ? rawSeats : 2;

  return {
    name: rawGuest && rawGuest.length > 0 ? rawGuest : fallbackName,
    seats,
    hasExplicitGuest: Boolean(rawGuest && rawGuest.length > 0),
  };
}

export function formatDotDate(iso: string, fallback: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return fallback;
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  return `${dd} · ${mm} · ${dt.getFullYear()}`;
}
