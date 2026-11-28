import { motion } from 'framer-motion';
import { BedDouble, Car, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { EventConfig } from '../types/event';
import { BotanicalDivider } from './Ornament';

interface VenueSectionProps {
  config: EventConfig;
}

export function VenueSection({ config }: VenueSectionProps) {
  if (!config.venue.enabled) return null;

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery ||
      `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
  const appleMapsUrl = `https://maps.apple.com/?q=${encodedQuery}`;
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="venue" className="py-24 sm:py-36 px-6 paper-grain">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
            {config.venue.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-6xl font-light text-[var(--color-ink)]">
            {config.venue.title}
          </h2>
          <BotanicalDivider className="mt-5" />
        </motion.div>

        {/* Stationery Destination Suite */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 stationery-card rounded-3xl p-6 sm:p-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Arched Estate Portrait */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-sm p-3 rounded-t-[999px] rounded-b-2xl border border-[var(--color-border)] bg-[var(--color-bg)]">
                <div className="overflow-hidden rounded-t-[999px] rounded-b-xl aspect-[4/5]">
                  <img
                    src={config.venue.image}
                    alt={config.venue.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                </div>
              </div>
            </div>

            {/* Destination Copy */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.28em] uppercase text-[var(--color-accent)]">
                <MapPin className="h-3.5 w-3.5" />
                The Setting
              </span>
              <h3 className="mt-3 font-serif-display text-3xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.venue.name}
              </h3>
              <address className="mt-3 not-italic font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)]">
                {config.venue.addressLine1} · {config.venue.addressLine2}
              </address>
              <p className="mt-5 text-sm sm:text-base leading-8 text-[var(--color-muted)]">
                {config.venue.description}
              </p>

              {/* Directions */}
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-bg)] transition-all hover:bg-[var(--color-accent)] hover:text-white"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Open in Google Maps
                </a>
                <a
                  href={appleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
                >
                  Apple Maps
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                </a>
              </div>
            </div>
          </div>

          {/* Map & Travel Notes */}
          <div className="mt-12 pt-10 border-t border-[var(--color-border)] grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] min-h-[260px]">
              <iframe
                title={`Map of ${config.venue.name}`}
                src={embedSrc}
                className="h-full w-full min-h-[260px] grayscale-[28%] contrast-[1.02]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              {config.venue.parkingNote && (
                <div className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/70 p-5">
                  <div className="flex items-center gap-2 text-[var(--color-accent)]">
                    <Car className="h-4 w-4" />
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                      Arrival & Valet
                    </h4>
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--color-muted)]">
                    {config.venue.parkingNote}
                  </p>
                </div>
              )}

              {config.venue.accommodationNote && (
                <div className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/70 p-5">
                  <div className="flex items-center gap-2 text-[var(--color-accent)]">
                    <BedDouble className="h-4 w-4" />
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                      Where to Stay
                    </h4>
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--color-muted)]">
                    {config.venue.accommodationNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
