import { useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Download, ExternalLink, MapPin } from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';

export function SaveOurDatePill({
  config,
  label = 'Save Our Date',
  sublabel = 'Add the celebration to your calendar',
  dark = false,
}: {
  config: EventConfig;
  label?: string;
  sublabel?: string;
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`w-full max-w-md mx-auto rounded-2xl border transition-all overflow-hidden ${
        dark
          ? 'border-white/15 bg-white/8 text-white'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-xs"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            <Calendar className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] truncate">{label}</p>
            <p
              className={`text-[11px] truncate ${
                dark ? 'text-white/70' : 'text-[var(--color-muted)]'
              }`}
            >
              {sublabel}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className={`grid grid-cols-1 @sm:grid-cols-2 gap-2 px-4 pb-4 pt-1 border-t ${
            dark ? 'border-white/10' : 'border-[var(--color-border)]'
          }`}
        >
          <a
            href={buildGoogleCalendarUrl(config)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] hover:opacity-85"
          >
            Google Calendar <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={() => downloadIcsFile(config)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            <Download className="h-3.5 w-3.5" /> Apple / .ICS
          </button>
        </div>
      )}
    </div>
  );
}

export function InteractiveCarouselGallery({
  config,
  dark = false,
}: {
  config: EventConfig;
  dark?: boolean;
}) {
  const photos = config.gallery.photos;
  const [index, setIndex] = useState(0);

  if (!config.gallery.enabled || photos.length === 0) return null;
  const safeIndex = index % photos.length;
  const current = photos[safeIndex];

  return (
    <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
        {config.gallery.eyebrow}
      </p>
      <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl">{config.gallery.title}</h2>
      {config.gallery.subtitle && (
        <p
          className={`mt-1.5 text-xs @sm:text-sm ${
            dark ? 'text-white/70' : 'text-[var(--color-muted)]'
          }`}
        >
          {config.gallery.subtitle}
        </p>
      )}

      <div className="relative mt-6 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-black/5 shadow-lg aspect-[4/5] @sm:aspect-[4/3]">
        <img
          src={current.src}
          alt={current.alt || current.caption}
          className="h-full w-full object-cover transition-all duration-500"
        />
        {current.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-5 pt-10 pb-4 text-left text-white">
            <p className="text-xs @sm:text-sm font-light">{current.caption}</p>
          </div>
        )}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => setIndex((i) => (i - 1 + photos.length) % photos.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-slate-900 shadow-md hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setIndex((i) => (i + 1) % photos.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-slate-900 shadow-md hover:bg-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="mt-3.5 flex items-center justify-center gap-1.5">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === safeIndex
                  ? 'w-6 bg-[var(--color-accent)]'
                  : 'w-2 bg-[var(--color-accent)]/30'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function VenueMapBlock({
  config,
  dark = false,
}: {
  config: EventConfig;
  dark?: boolean;
}) {
  if (!config.venue.enabled) return null;
  const query = encodeURIComponent(
    config.venue.mapQuery || `${config.venue.name}, ${config.venue.addressLine2}`
  );
  const embedSrc = `https://maps.google.com/maps?q=${query}&z=14&output=embed`;
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
        {config.venue.eyebrow}
      </p>
      <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl">{config.venue.name}</h2>
      <p
        className={`mt-1.5 text-xs @sm:text-sm ${
          dark ? 'text-white/75' : 'text-[var(--color-muted)]'
        }`}
      >
        {config.venue.addressLine1} · {config.venue.addressLine2}
      </p>
      {config.venue.description && (
        <p
          className={`mt-3 text-xs @sm:text-sm leading-relaxed max-w-lg mx-auto ${
            dark ? 'text-white/75' : 'text-[var(--color-muted)]'
          }`}
        >
          {config.venue.description}
        </p>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--color-border)] shadow-md">
        <iframe
          title={`Map to ${config.venue.name}`}
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-56 w-full border-0"
        />
      </div>

      <a
        href={directionsHref}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white shadow-sm hover:opacity-90"
        style={{ backgroundColor: 'var(--color-accent)' }}
      >
        <MapPin className="h-3.5 w-3.5" /> Get Directions
      </a>
    </section>
  );
}

export function DressCodePaletteBlock({
  config,
  dark = false,
}: {
  config: EventConfig;
  dark?: boolean;
}) {
  if (!config.dressCode.enabled) return null;
  return (
    <section className="py-10 px-5 @sm:px-8 max-w-xl mx-auto text-center">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
        {config.dressCode.eyebrow || 'What to Wear'}
      </p>
      <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl">{config.dressCode.title}</h2>
      <p
        className={`mt-2 text-xs @sm:text-sm leading-relaxed ${
          dark ? 'text-white/75' : 'text-[var(--color-muted)]'
        }`}
      >
        {config.dressCode.description}
      </p>
      {config.dressCode.palette.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {config.dressCode.palette.map((sw) => (
            <div key={sw.name} className="flex flex-col items-center gap-1">
              <span
                className="h-9 w-9 rounded-full border border-black/15 shadow-xs"
                style={{ backgroundColor: sw.hex }}
              />
              <span className="text-[10px] opacity-80">{sw.name}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
