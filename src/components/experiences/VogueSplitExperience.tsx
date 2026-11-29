import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import {
  ArrowUpRight,
  CalendarPlus,
  Download,
  MapPin,
  Navigation,
} from 'lucide-react';
import { resolveThemeArtwork } from '../../config/themeArtworks';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';
import { AnimeFiligreeDivider, AnimeRevealText, ScrollDepthParallax } from '../AnimePrimitives';
import { RsvpSection } from '../RsvpSection';

interface ExperienceProps {
  config: EventConfig;
  guestName: string;
  slug: string;
}

export function VogueSplitExperience({ config, guestName, slug }: ExperienceProps) {
  const artwork = resolveThemeArtwork(config);
  const countdown = useCountdown(config.hero.dateISO);
  const [activeMoodImg, setActiveMoodImg] = useState<string>(config.hero.backgroundImage);
  const [calOpen, setCalOpen] = useState(false);
  const streamRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveMoodImg(config.hero.backgroundImage);
  }, [config.hero.backgroundImage]);

  useEffect(() => {
    const root = streamRef.current;
    if (!root) return;
    const blocks = root.querySelectorAll<HTMLElement>('[data-vogue-block]');
    if (!blocks.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const mood = el.dataset.moodSrc;
            if (mood) setActiveMoodImg(mood);
            if (!el.dataset.animated) {
              el.dataset.animated = '1';
              animate(el, {
                y: [34, 0],
                opacity: [0, 1],
                duration: 900,
                ease: 'outExpo',
              });
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    blocks.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, [config.themeId]);

  // Stagger itinerary rows on scroll
  const scheduleListRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = scheduleListRef.current;
    if (!el) return;
    const rows = el.querySelectorAll<HTMLElement>('[data-itinerary-row]');
    if (!rows.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate(rows, {
            x: [-24, 0],
            opacity: [0, 1],
            delay: stagger(85),
            duration: 820,
            ease: 'outQuart',
          });
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery ||
      `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div className="relative bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      {/* ==================== SPLIT-SCREEN STICKY EDITORIAL SHOWCASE ==================== */}
      <div className="mx-auto max-w-[1440px] grid grid-cols-1 @lg:grid-cols-12">
        {/* LEFT 5 COLUMNS: Sticky Mood Portrait Showcase */}
        <aside className="relative @lg:col-span-5 @lg:sticky @lg:top-0 @lg:h-[100svh] min-h-[68svh] overflow-hidden border-b @lg:border-b-0 @lg:border-r border-[var(--color-border)]">
          {artwork.heroTextureUrl && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45"
              style={{ backgroundImage: `url(${artwork.heroTextureUrl})` }}
            />
          )}

          <div className="relative h-full w-full p-5 @sm:p-8 flex flex-col justify-between">
            {/* Top Editorial Issue Masthead */}
            <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.32em] uppercase text-[var(--color-accent)] font-semibold">
              <span>{config.footer.monogram}</span>
              <span>{config.hero.displayDate}</span>
            </div>

            {/* Central Sculpted Arch / Editorial Window */}
            <div className="relative z-10 my-6 mx-auto w-full max-w-[360px] aspect-[3/4] rounded-t-full rounded-b-2xl border-2 border-[var(--color-accent)]/50 bg-[var(--color-surface)] p-2 shadow-2xl overflow-hidden">
              <img
                key={activeMoodImg}
                src={activeMoodImg}
                alt={config.meta.pageTitle}
                className="h-full w-full rounded-t-full rounded-b-xl object-cover transition-all duration-700 animate-[fadeIn_0.65s_ease-out]"
              />
            </div>

            {/* Bottom Live Countdown Bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-4 text-[10px] tracking-[0.24em] uppercase">
              <span className="text-[var(--color-muted)] truncate">{config.hero.locationShort}</span>
              {countdown.status === 'upcoming' && (
                <span className="font-mono font-semibold text-[var(--color-accent)] shrink-0">
                  {countdown.days}D · {countdown.hours}H · {countdown.minutes}M · {countdown.seconds}S
                </span>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT 7 COLUMNS: Scrolling Kinetic Editorial Narrative */}
        <div ref={streamRef} className="@lg:col-span-7 divide-y divide-[var(--color-border)]">
          {/* CHAPTER 00: EDITORIAL HERO */}
          <section
            id="top"
            data-vogue-block
            data-mood-src={config.hero.backgroundImage}
            className="px-5 @sm:px-10 @lg:px-16 py-16 @sm:py-24 min-h-[88svh] flex flex-col justify-center"
          >
            {guestName && (
              <div className="mb-5">
                <span className="inline-block rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/35 px-4 py-1 font-serif-display italic text-base text-[var(--color-ink)]">
                  Exclusively for {guestName}
                </span>
              </div>
            )}

            <p className="text-[10px] @sm:text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
              01 / {config.hero.eyebrow}
            </p>

            <h1
              className="mt-4 font-serif-display font-light text-[var(--color-ink)] leading-[1.06] break-words"
              style={{ fontSize: 'clamp(2.35rem, 6.2cqi, 4.75rem)' }}
            >
              <AnimeRevealText text={config.hero.primaryName} className="justify-start" />
              {config.hero.secondaryName && (
                <>
                  <span className="block @sm:inline font-script text-[var(--color-accent)] mx-2 text-[0.82em]">
                    {config.hero.connector || '&'}
                  </span>
                  <AnimeRevealText
                    text={config.hero.secondaryName}
                    delayMs={170}
                    className="justify-start"
                  />
                </>
              )}
            </h1>

            <AnimeFiligreeDivider className="my-7 !mx-0" />

            <p className="max-w-xl font-serif-display italic text-lg @sm:text-2xl text-[var(--color-muted)] leading-relaxed">
              {config.hero.subtitle}
            </p>

            {/* Editorial Three-Column Metadata */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-y border-[var(--color-border)] py-4">
              <div>
                <div className="text-[9px] tracking-[0.24em] uppercase text-[var(--color-accent)]">
                  The Date
                </div>
                <div className="mt-1 text-xs @sm:text-sm font-medium text-[var(--color-ink)]">
                  {config.hero.displayDate}
                </div>
              </div>
              <div className="border-x border-[var(--color-border)] px-3">
                <div className="text-[9px] tracking-[0.24em] uppercase text-[var(--color-accent)]">
                  Ceremony
                </div>
                <div className="mt-1 text-xs @sm:text-sm font-medium text-[var(--color-ink)]">
                  {config.hero.displayTime || '4:30 PM'}
                </div>
              </div>
              <div>
                <div className="text-[9px] tracking-[0.24em] uppercase text-[var(--color-accent)]">
                  Destination
                </div>
                <div className="mt-1 text-xs @sm:text-sm font-medium text-[var(--color-ink)]">
                  {config.hero.locationShort}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#rsvp"
                className="rounded-full bg-[var(--color-ink)] px-7 py-3.5 text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition"
              >
                RSVP Now
              </a>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCalOpen((s) => !s)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-5 py-3.5 text-[11px] tracking-[0.22em] uppercase text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                  Save Date
                </button>
                {calOpen && (
                  <div className="absolute left-0 mt-2 w-52 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-xl z-30">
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

            {config.hero.quote && (
              <blockquote className="mt-12 border-l-2 border-[var(--color-accent)]/50 pl-4 font-serif-display italic text-base @sm:text-lg text-[var(--color-muted)]">
                {config.hero.quote}
                {config.hero.quoteAuthor && (
                  <footer className="mt-1 not-italic text-[10px] tracking-[0.26em] uppercase text-[var(--color-accent)]">
                    — {config.hero.quoteAuthor}
                  </footer>
                )}
              </blockquote>
            )}
          </section>

          {/* CHAPTER 02: EDITORIAL STORY STREAM */}
          {config.story.enabled && config.story.chapters.length > 0 && (
            <section
              id="story"
              data-vogue-block
              data-mood-src={config.story.chapters[0]?.image}
              className="px-5 @sm:px-10 @lg:px-16 py-16 @sm:py-24 space-y-12"
            >
              <div>
                <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                  02 / {config.story.eyebrow}
                </p>
                <h2
                  className="mt-2 font-serif-display font-light text-[var(--color-ink)]"
                  style={{ fontSize: 'clamp(1.9rem, 4.5cqi, 3.3rem)' }}
                >
                  {config.story.title}
                </h2>
                <p className="mt-3 font-serif-display italic text-base @sm:text-xl text-[var(--color-muted)]">
                  {config.story.lead}
                </p>
              </div>

              <div className="space-y-10">
                {config.story.chapters.map((ch, idx) => (
                  <article
                    key={ch.id}
                    onMouseEnter={() => setActiveMoodImg(ch.image)}
                    className="group grid grid-cols-1 @sm:grid-cols-12 gap-5 items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/65 p-4 @sm:p-6 transition hover:border-[var(--color-accent)]/50"
                  >
                    <div className="@sm:col-span-4 aspect-[4/5] rounded-xl overflow-hidden">
                      <img
                        src={ch.image}
                        alt={ch.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="@sm:col-span-8 space-y-2">
                      <div className="flex items-center gap-2 text-[10px] tracking-[0.28em] uppercase text-[var(--color-accent)]">
                        <span>0{idx + 1}</span>
                        <span>·</span>
                        <span>{ch.year}</span>
                      </div>
                      <h3 className="font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                        {ch.title}
                      </h3>
                      <p className="text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)]">
                        {ch.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* CHAPTER 03: NUMBERED ARCHITECTURAL ITINERARY */}
          {config.schedule.enabled && config.schedule.items.length > 0 && (
            <section
              id="schedule"
              data-vogue-block
              className="px-5 @sm:px-10 @lg:px-16 py-16 @sm:py-24"
            >
              <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                03 / {config.schedule.eyebrow}
              </p>
              <h2
                className="mt-2 font-serif-display font-light text-[var(--color-ink)]"
                style={{ fontSize: 'clamp(1.9rem, 4.5cqi, 3.3rem)' }}
              >
                {config.schedule.title}
              </h2>

              <div ref={scheduleListRef} className="mt-10 divide-y divide-[var(--color-border)]">
                {config.schedule.items.map((item, idx) => (
                  <div
                    key={item.id}
                    data-itinerary-row
                    className="py-6 grid grid-cols-1 @sm:grid-cols-12 gap-3 items-baseline"
                  >
                    <div className="@sm:col-span-4 flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[var(--color-accent)]">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[var(--color-ink)]">
                        {item.time}
                      </span>
                    </div>
                    <div className="@sm:col-span-8 space-y-1">
                      <h3 className="font-serif-display text-2xl text-[var(--color-ink)]">
                        {item.title}
                      </h3>
                      <p className="text-[11px] tracking-wider uppercase text-[var(--color-accent)] inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {item.location}
                      </p>
                      <p className="text-xs @sm:text-sm text-[var(--color-muted)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CHAPTER 04: VENUE & ATTIRE BENTO PAIR */}
          <section
            id="venue"
            data-vogue-block
            data-mood-src={config.venue.image}
            className="px-5 @sm:px-10 @lg:px-16 py-16 @sm:py-24 grid grid-cols-1 @sm:grid-cols-2 gap-6"
          >
            {config.venue.enabled && (
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                    04 / {config.venue.eyebrow}
                  </span>
                  <h3 className="font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                    {config.venue.name}
                  </h3>
                  <p className="text-xs text-[var(--color-muted)]">
                    {config.venue.addressLine1}, {config.venue.addressLine2}
                  </p>
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed pt-1">
                    {config.venue.description}
                  </p>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3 text-[11px] tracking-[0.2em] uppercase text-[var(--color-ink)] hover:border-[var(--color-accent)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Navigation className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Open Directions
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--color-accent)]" />
                </a>
              </div>
            )}

            {config.dressCode.enabled && (
              <div
                id="details"
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                    05 / {config.dressCode.eyebrow}
                  </span>
                  <h3 className="font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                    {config.dressCode.title}
                  </h3>
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                    {config.dressCode.description}
                  </p>
                </div>

                {config.dressCode.palette.length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {config.dressCode.palette.map((sw) => (
                      <div key={sw.name} className="flex items-center gap-1.5">
                        <span
                          className="h-6 w-6 rounded-full border border-black/15 shadow-xs"
                          style={{ backgroundColor: sw.hex }}
                          title={sw.name}
                        />
                        <span className="text-[10px] tracking-wider uppercase text-[var(--color-muted)]">
                          {sw.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ==================== FULL-WIDTH 35MM FILMSTRIP GALLERY ==================== */}
      {config.gallery.enabled && config.gallery.photos.length > 0 && (
        <section
          id="gallery"
          className="py-16 px-5 @sm:px-10 @lg:px-16 border-t border-[var(--color-border)] bg-[var(--color-surface-alt)]/35"
        >
          <ScrollDepthParallax speed={-14} className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
              <div>
                <p className="text-[10px] tracking-[0.32em] uppercase text-[var(--color-accent)]">
                  {config.gallery.eyebrow}
                </p>
                <h2 className="mt-1 font-serif-display text-3xl @sm:text-5xl font-light text-[var(--color-ink)]">
                  {config.gallery.title}
                </h2>
              </div>
              <span className="text-[10px] tracking-[0.26em] uppercase text-[var(--color-muted)]">
                SWIPE LOOKBOOK →
              </span>
            </div>

            <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
              {config.gallery.photos.map((p) => (
                <figure
                  key={p.id}
                  onMouseEnter={() => setActiveMoodImg(p.src)}
                  className="snap-start shrink-0 w-64 @sm:w-80 rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    <img
                      src={p.src}
                      alt={p.alt}
                      loading="lazy"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  {p.caption && (
                    <figcaption className="px-4 py-3 text-xs font-serif-display italic text-[var(--color-muted)]">
                      {p.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </ScrollDepthParallax>
        </section>
      )}

      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}
