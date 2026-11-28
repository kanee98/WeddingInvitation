import { motion } from 'framer-motion';
import { BedDouble, Car, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface VenueSectionProps {
  config: EventConfig;
}

export function VenueSection({ config }: VenueSectionProps) {
  if (!config.venue.enabled) return null;

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery || `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
  const appleMapsUrl = `https://maps.apple.com/?q=${encodedQuery}`;
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="venue" className="py-24 sm:py-32 px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-[var(--color-accent)]">
            {config.venue.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
            {config.venue.title}
          </h2>
        </motion.div>

        {/* Main Venue Split Card */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75 }}
          className="mt-14 grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_20px_60px_-28px_rgba(0,0,0,0.2)]"
        >
          {/* Left Photo */}
          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px]">
            <img
              src={config.venue.image}
              alt={config.venue.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          {/* Right Info */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <span className="inline-flex items-center gap-2 text-xs tracking-[0.22em] uppercase text-[var(--color-accent)]">
              <MapPin className="h-4 w-4" />
              Location
            </span>
            <h3 className="mt-3 font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)]">
              {config.venue.name}
            </h3>
            <address className="mt-3 not-italic text-sm text-[var(--color-muted)] leading-relaxed">
              <div>{config.venue.addressLine1}</div>
              <div>{config.venue.addressLine2}</div>
            </address>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
              {config.venue.description}
            </p>

            {/* Directions Actions */}
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-bg)] transition-colors hover:bg-[var(--color-accent)] hover:text-white"
              >
                <Navigation className="h-3.5 w-3.5" />
                Google Maps
              </a>
              <a
                href={appleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
              >
                Apple Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Map + Practical Info Row */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Map Embed */}
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] min-h-[280px] shadow-sm">
            <iframe
              title={`Map of ${config.venue.name}`}
              src={embedSrc}
              className="h-full w-full min-h-[280px] grayscale-[20%] contrast-[1.02]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Travel & Stay Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <Car className="h-4 w-4" />
                <h4 className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Arrival & Parking
                </h4>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                {config.venue.parkingNote}
              </p>
            </div>

            <div className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <BedDouble className="h-4 w-4" />
                <h4 className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Accommodations
                </h4>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                {config.venue.accommodationNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

