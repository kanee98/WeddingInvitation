import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { CalendarPlus, Download, MapPin, Navigation } from 'lucide-react';
import { resolveThemeArtwork, THEME_CARD_TEXTURES } from '../../config/themeArtworks';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';
import {
  AnimeFiligreeDivider,
  AnimeRevealText,
  ParallaxTiltCard,
  ScrollDepthParallax,
} from '../AnimePrimitives';
import { RsvpSection } from '../RsvpSection';

interface ExperienceProps {
  config: EventConfig;
  guestName: string;
  slug: string;
}

function parseDateParts(dateISO: string, fallback: string) {
  const dt = new Date(dateISO);
  if (Number.isNaN(dt.getTime())) {
    return { weekday: 'CELEBRATION', month: 'DATE', day: fallback, year: '' };
  }
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase(),
    month: dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: String(dt.getDate()),
    year: String(dt.getFullYear()),
  };
}

export function AtelierBentoExperience({ config, guestName, slug }: ExperienceProps) {
  const artwork = resolveThemeArtwork(config);
  const countdown = useCountdown(config.hero.dateISO);
  const [calOpen, setCalOpen] = useState(false);
  const bentoRef = useRef<HTMLDivElement | null>(null);

  const dateParts = parseDateParts(config.hero.dateISO, config.hero.displayDate);
  const isBeeralu = artwork.isBeeralu;
  const heroSheet = isBeeralu
    ? THEME_CARD_TEXTURES.beeraluLaceFrame
    : THEME_CARD_TEXTURES.goldenPeony;

  useEffect(() => {
    const root = bentoRef.current;
    if (!root) return;
    const cards = root.querySelectorAll<HTMLElement>('[data-atelier-card]');
    if (!cards.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate(cards, {
            y: [32, 0],
            scale: [0.97, 1],
            opacity: [0, 1],
            delay: stagger(90),
            duration: 860,
            ease: 'outExpo',
          });
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(root);
    return () => obs.disconnect();
  }, [config.themeId]);

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery ||
      `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="relative bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      {/* ==================== 1. 3D INTERACTIVE LETTERPRESS KEEPSAKE HERO ==================== */}
      <section
        id="top"
        className="relative min-h-[100svh] flex flex-col items-center justify-center px-3 @sm:px-8 py-12 @sm:py-16"
      >
        <div className="w-full max-w-[660px]">
          <ParallaxTiltCard
            maxTilt={3.8}
            className={`w-full rounded-2xl shadow-[0_32px_90px_-18px_rgba(32,24,18,0.28)] overflow-hidden text-center ${
              isBeeralu ? '' : 'border border-[var(--color-accent)]/30'
            }`}
            style={{
              backgroundImage: `url(${heroSheet})`,
              backgroundSize: isBeeralu ? '100% 100%' : 'cover',
              backgroundPosition: 'center',
            }}
          >
            {!isBeeralu && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(253,251,247,0.85) 0%, rgba(253,251,247,0.34) 68%, transparent 92%)',
                }}
              />
            )}

            <div
              className={
                isBeeralu
                  ? 'relative z-10 m-[12%] @sm:m-[15.5%] rounded-xl border border-[#d6cbb9] bg-[#faf7f2]/96 px-4 @sm:px-8 py-7 @sm:py-10 shadow-inner'
                  : 'relative z-10 mx-4 @sm:mx-12 my-12 @sm:my-16 rounded-2xl border border-[var(--color-accent)]/25 bg-[#fdfbf7]/90 backdrop-blur-[2px] px-5 @sm:px-10 py-9 @sm:py-12 shadow-xs'
              }
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-accent)]/55 bg-[#faf7f2] font-serif-display text-xs tracking-[0.18em] text-[var(--color-accent)]">
                {config.footer.monogram}
              </div>

              {guestName && (
                <div className="mb-2.5">
                  <span className="inline-block rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)]/45 px-3.5 py-0.5 font-serif-display italic text-sm text-[var(--color-ink)]">
                    Dearest {guestName}
                  </span>
                </div>
              )}

              <p className="text-[9px] @sm:text-[11px] tracking-[0.26em] uppercase text-[var(--color-accent)] font-semibold">
                {config.hero.eyebrow}
              </p>

              {/* Cameo Portrait */}
              <div className="mx-auto my-4 w-24 h-32 @sm:w-36 @sm:h-44 rounded-full p-1.5 border border-[var(--color-accent)]/55 bg-white shadow-md overflow-hidden">
                <img
                  src={config.hero.backgroundImage}
                  alt={config.meta.pageTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <h1
                className="font-serif-display font-light text-[var(--color-ink)] leading-[1.14] break-words px-1"
                style={{
                  fontSize: isBeeralu
                    ? 'clamp(1.38rem, 4.8cqi, 2.65rem)'
                    : 'clamp(1.55rem, 5.4cqi, 3.35rem)',
                }}
              >
                <AnimeRevealText text={config.hero.primaryName} />
                {config.hero.secondaryName && (
                  <>
                    <span className="block @sm:inline font-script text-[var(--color-accent)] mx-2 text-[0.9em]">
                      {config.hero.connector || '&'}
                    </span>
                    <AnimeRevealText text={config.hero.secondaryName} delayMs={150} />
                  </>
                )}
              </h1>

              <AnimeFiligreeDivider className="my-3.5" />

              <p className="mx-auto max-w-sm text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)]">
                {config.hero.subtitle}
              </p>

              {/* Letterpress Split Date Stamp */}
              <div className="mx-auto mt-5 max-w-xs border-y border-[var(--color-border)] py-2.5 grid grid-cols-3 items-center divide-x divide-[var(--color-border)]">
                <div className="px-1 text-[9px] @sm:text-[10px] font-semibold tracking-[0.14em] uppercase">
                  {dateParts.weekday}
                </div>
                <div className="px-1">
                  <div className="text-[8px] tracking-[0.2em] uppercase text-[var(--color-accent)]">
                    {dateParts.month}
                  </div>
                  <div className="font-serif-display text-2xl @sm:text-3xl font-semibold leading-none my-0.5">
                    {dateParts.day}
                  </div>
                  <div className="text-[8px] tracking-[0.2em] text-[var(--color-muted)]">
                    {dateParts.year}
                  </div>
                </div>
                <div className="px-1 text-[9px] @sm:text-[10px] font-semibold tracking-[0.12em] uppercase leading-tight">
                  {config.hero.displayTime || 'Ceremony'}
                </div>
              </div>
            </div>
          </ParallaxTiltCard>

          {/* Action & Countdown Strip Below Keepsake */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#rsvp"
              className="rounded-full bg-[var(--color-ink)] px-7 py-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition"
            >
              Kindly Respond
            </a>
            <div className="relative">
              <button
                type="button"
                onClick={() => setCalOpen((s) => !s)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-[var(--color-ink)] cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Save Date
              </button>
              {calOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-52 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-xl z-30 text-left">
                  <a
                    href={buildGoogleCalendarUrl(config)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setCalOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      downloadIcsFile(config);
                      setCalOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Apple / Outlook (.ics)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. PARALLAX POLAROID KEEPSAKE STORY COLLAGE ==================== */}
      {config.story.enabled && config.story.chapters.length > 0 && (
        <section id="story" className="py-16 @sm:py-24 px-4 @sm:px-8 @lg:px-14">
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                {config.story.eyebrow}
              </p>
              <h2
                className="mt-2 font-serif-display font-light text-[var(--color-ink)]"
                style={{ fontSize: 'clamp(2rem, 5cqi, 3.6rem)' }}
              >
                {config.story.title}
              </h2>
              <AnimeFiligreeDivider className="my-4" />
              <p className="font-serif-display italic text-base @sm:text-xl text-[var(--color-muted)]">
                {config.story.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-3 gap-7">
              {config.story.chapters.map((ch, idx) => (
                <ScrollDepthParallax
                  key={ch.id}
                  speed={idx % 2 === 0 ? -18 : 18}
                  className="h-full"
                >
                  <article
                    className={`h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 pb-6 shadow-lg transition-transform duration-500 hover:rotate-0 ${
                      idx === 0 ? '@md:-rotate-1' : idx === 2 ? '@md:rotate-1' : ''
                    }`}
                  >
                    <div className="aspect-[4/5] rounded-xl overflow-hidden bg-[var(--color-surface-alt)]">
                      <img
                        src={ch.image}
                        alt={ch.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-4 px-1">
                      <span className="text-[10px] tracking-[0.26em] uppercase text-[var(--color-accent)] font-semibold">
                        {ch.year}
                      </span>
                      <h3 className="mt-1 font-serif-display text-2xl text-[var(--color-ink)]">
                        {ch.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                        {ch.description}
                      </p>
                    </div>
                  </article>
                </ScrollDepthParallax>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 3. MODULAR ATELIER BENTO EVENT SUITE ==================== */}
      <section className="py-14 @sm:py-20 px-4 @sm:px-8 @lg:px-14 bg-[var(--color-surface-alt)]/45 border-y border-[var(--color-border)]">
        <div ref={bentoRef} className="mx-auto max-w-6xl grid grid-cols-1 @lg:grid-cols-12 gap-6">
          {/* Bento A: Countdown Tile */}
          <div
            data-atelier-card
            className="@lg:col-span-5 stationery-card rounded-3xl p-7 flex flex-col justify-between text-center"
          >
            <div>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                Counting Every Moment
              </span>
              <h3 className="mt-2 font-serif-display text-3xl text-[var(--color-ink)]">
                {config.hero.displayDate}
              </h3>
              <p className="mt-1 text-xs tracking-[0.2em] uppercase text-[var(--color-muted)]">
                {config.hero.locationShort}
              </p>
            </div>

            {countdown.status === 'upcoming' && (
              <div className="my-6 grid grid-cols-4 gap-2">
                {[
                  { l: 'Days', v: countdown.days },
                  { l: 'Hours', v: countdown.hours },
                  { l: 'Mins', v: countdown.minutes },
                  { l: 'Secs', v: countdown.seconds },
                ].map((c) => (
                  <div
                    key={c.l}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] py-3 px-1"
                  >
                    <div className="font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)] tabular-nums">
                      {String(c.v).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] tracking-[0.2em] uppercase text-[var(--color-muted)]">
                      {c.l}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="font-serif-display italic text-sm text-[var(--color-muted)]">
              {config.hero.quote}
            </p>
          </div>

          {/* Bento B: Timeline Tile */}
          {config.schedule.enabled && config.schedule.items.length > 0 && (
            <div
              id="schedule"
              data-atelier-card
              className="@lg:col-span-7 stationery-card rounded-3xl p-7 @sm:p-9"
            >
              <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                {config.schedule.eyebrow}
              </span>
              <h3 className="mt-1 font-serif-display text-3xl text-[var(--color-ink)]">
                {config.schedule.title}
              </h3>

              <div className="mt-6 space-y-5">
                {config.schedule.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex flex-col @sm:flex-row @sm:items-baseline gap-2 @sm:gap-5 pb-4 border-b border-[var(--color-border)] last:border-b-0 last:pb-0"
                  >
                    <span className="shrink-0 w-28 text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-accent)]">
                      {it.time}
                    </span>
                    <div>
                      <h4 className="font-serif-display text-xl text-[var(--color-ink)]">
                        {it.title}
                      </h4>
                      <p className="text-[11px] text-[var(--color-muted)] inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[var(--color-accent)]" /> {it.location}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-muted)] leading-relaxed">
                        {it.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bento C: Venue & Map Tile */}
          {config.venue.enabled && (
            <div
              id="venue"
              data-atelier-card
              className="@lg:col-span-7 stationery-card rounded-3xl p-7 grid grid-cols-1 @sm:grid-cols-12 gap-5 items-center"
            >
              <div className="@sm:col-span-6 space-y-2.5">
                <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                  {config.venue.eyebrow}
                </span>
                <h3 className="font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                  {config.venue.name}
                </h3>
                <p className="text-xs text-[var(--color-muted)]">
                  {config.venue.addressLine1} · {config.venue.addressLine2}
                </p>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  {config.venue.description}
                </p>
                <div className="pt-2">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--color-bg)]"
                  >
                    <Navigation className="h-3 w-3" /> Directions
                  </a>
                </div>
              </div>
              <div className="@sm:col-span-6 h-52 rounded-2xl overflow-hidden border border-[var(--color-border)]">
                <iframe
                  title={config.venue.name}
                  src={embedSrc}
                  loading="lazy"
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          )}

          {/* Bento D: Dress Code Palette Tile */}
          {config.dressCode.enabled && (
            <div
              id="details"
              data-atelier-card
              className="@lg:col-span-5 stationery-card rounded-3xl p-7 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                  {config.dressCode.eyebrow}
                </span>
                <h3 className="mt-1 font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                  {config.dressCode.title}
                </h3>
                <p className="mt-2 text-xs text-[var(--color-muted)] leading-relaxed">
                  {config.dressCode.description}
                </p>
              </div>
              {config.dressCode.palette.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {config.dressCode.palette.map((sw) => (
                    <div key={sw.name} className="flex flex-col items-center gap-1">
                      <span
                        className="h-11 w-11 rounded-full border-2 border-white shadow-md ring-1 ring-[var(--color-border)]"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="text-[9px] tracking-wider uppercase text-[var(--color-muted)]">
                        {sw.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ==================== 4. MASONRY GALLERY STRIP ==================== */}
      {config.gallery.enabled && config.gallery.photos.length > 0 && (
        <section id="gallery" className="py-16 px-4 @sm:px-8 @lg:px-14">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-10">
              <p className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                {config.gallery.eyebrow}
              </p>
              <h2 className="mt-1 font-serif-display text-3xl @sm:text-5xl font-light text-[var(--color-ink)]">
                {config.gallery.title}
              </h2>
            </div>
            <div className="grid grid-cols-2 @md:grid-cols-4 gap-4">
              {config.gallery.photos.map((p) => (
                <div
                  key={p.id}
                  className="aspect-[3/4] rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
                >
                  <img
                    src={p.src}
                    alt={p.alt}
                    loading="lazy"
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}
