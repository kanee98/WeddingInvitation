import { Car, Hotel, MapPin, Navigation } from 'lucide-react';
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
        className="mx-auto mt-5 max-w-[345px] overflow-hidden rounded-3xl border shadow-xs"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        {content.venueImage && (
          <div className="aspect-[16/9] w-full overflow-hidden">
            <img
              src={content.venueImage}
              alt={content.venueSummary}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6">
          {!content.venueImage && (
            <div
              className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--inv-surface-alt)',
                color: 'var(--inv-accent)',
              }}
            >
              <MapPin className="h-5 w-5" />
            </div>
          )}

          <h4
            className="text-lg font-medium"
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

          {(content.parkingNote || content.accommodationNote) && (
            <div
              className="mt-4 space-y-2 rounded-2xl border p-3 text-left text-[11px]"
              style={{
                borderColor: 'var(--inv-border)',
                backgroundColor: 'var(--inv-canvas)',
                color: 'var(--inv-muted)',
              }}
            >
              {content.parkingNote && (
                <p className="flex items-start gap-2">
                  <Car className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--inv-accent)' }} />
                  <span>{content.parkingNote}</span>
                </p>
              )}
              {content.accommodationNote && (
                <p className="flex items-start gap-2">
                  <Hotel className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--inv-accent)' }} />
                  <span>{content.accommodationNote}</span>
                </p>
              )}
            </div>
          )}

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
      </div>
    </section>
  );
}
