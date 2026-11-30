import { MapPin, Navigation } from 'lucide-react';
import type {
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';

interface VenueSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  vernacular?: 'sinhala' | 'tamil' | null;
  onOpenMap: () => void;
}

export function VenueSection({
  template,
  content,
  vernacular,
  onOpenMap,
}: VenueSectionProps) {
  const isDark = template.palette.mode === 'dark';
  const heading =
    vernacular === 'sinhala'
      ? 'උත්සව ශාලාව සහ මඟ පෙන්වීම'
      : vernacular === 'tamil'
        ? 'திருமண மண்டபம் & வழித்தடம்'
        : 'The Venue';

  return (
    <section id="venue" data-reveal="section" className="relative px-5 py-8 text-center">
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.3em]"
        style={{ color: 'var(--inv-accent)' }}
      >
        Location &amp; Arrival
      </p>
      <h3
        className="mt-1.5 text-2xl font-normal"
        style={{
          color: 'var(--inv-ink)',
          fontFamily: vernacular ? "'Noto Serif Sinhala', 'Noto Serif Tamil', serif" : 'var(--font-display)',
        }}
      >
        {heading}
      </h3>

      <div
        className="mx-auto mt-5 max-w-[345px] overflow-hidden rounded-3xl border p-6 shadow-xs"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <div
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--inv-surface-alt)',
            color: 'var(--inv-accent)',
          }}
        >
          <MapPin className="h-5 w-5" />
        </div>

        <h4
          className="mt-3.5 text-lg font-medium"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
        >
          {content.venueSummary}
        </h4>

        <p
          className="mt-1 text-xs leading-relaxed"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
        >
          {content.venueAddress}
        </p>

        <button
          type="button"
          onClick={onOpenMap}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] shadow-xs transition hover:opacity-95 cursor-pointer"
          style={{
            backgroundColor: template.palette.accent,
            color: isDark ? '#121318' : '#FFFDF9',
          }}
        >
          <Navigation className="h-3.5 w-3.5" />
          {vernacular === 'sinhala' ? 'මඟ පෙන්වීම (Google Maps)' : 'View Venue Map'}
        </button>
      </div>
    </section>
  );
}
