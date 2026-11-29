import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { normalizeThemeId } from '../../config/presets';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { getMandalaLang, setMandalaLang } from '../EnvelopeIntro';
import { RsvpSection } from '../RsvpSection';
import {
  DressCodePaletteBlock,
  InteractiveCarouselGallery,
  SaveOurDatePill,
  VenueMapBlock,
} from './InvitationSharedBlocks';

interface Props {
  config: EventConfig;
  guestName: string;
  slug: string;
  variant: 'mandala-bilingual' | 'chapel-rose';
}

export function MandalaAndChapelExperience({ config, guestName, slug, variant }: Props) {
  const themeId = normalizeThemeId(config.themeId);
  const isMandalaaSignature = themeId === 'mandalaa-lotus';
  const [lang, setLang] = useState<'si' | 'en'>(getMandalaLang);
  const cd = useCountdown(config.hero.dateISO);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<'si' | 'en'>;
      if (custom.detail === 'si' || custom.detail === 'en') setLang(custom.detail);
    };
    window.addEventListener('inv-mandala-lang', handler);
    return () => window.removeEventListener('inv-mandala-lang', handler);
  }, []);

  const dt = new Date(config.hero.dateISO);
  const yearStr = Number.isNaN(dt.getTime()) ? '2027' : String(dt.getFullYear());
  const dayStr = Number.isNaN(dt.getTime()) ? '19' : String(dt.getDate());
  const monthEn = Number.isNaN(dt.getTime())
    ? 'AUGUST'
    : dt.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();

  /* ==================== CHAPEL VOWS ROSE WINDOW SUITE (#09 chapel-vows) ==================== */
  if (variant === 'chapel-rose') {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)]">
        <section className="relative py-16 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          {/* Cathedral Stained-Glass Rose Window Medallion */}
          <div className="mx-auto h-32 w-32 text-[var(--color-accent)]">
            <svg viewBox="0 0 200 200" className="h-full w-full" fill="none" stroke="currentColor">
              <circle cx="100" cy="100" r="92" strokeWidth="2.2" />
              <circle cx="100" cy="100" r="76" strokeWidth="1.2" />
              <circle cx="100" cy="100" r="28" strokeWidth="1.6" />
              {Array.from({ length: 12 }).map((_, i) => (
                <g key={i} transform={`rotate(${i * 30} 100 100)`}>
                  <path d="M100 24 C109 48, 109 64, 100 72 C91 64, 91 48, 100 24 Z" strokeWidth="1.2" />
                  <circle cx="100" cy="16" r="4" />
                </g>
              ))}
              <path d="M100 84 V116 M88 96 H112" strokeWidth="2.2" />
            </svg>
          </div>

          <p className="mt-5 text-[10px] uppercase tracking-[0.34em] text-[var(--color-muted)]">
            {config.hero.eyebrow}
          </p>
          <h1 className="mt-3 font-serif-display text-4xl @sm:text-6xl font-medium tracking-tight">
            {config.hero.primaryName}{' '}
            <span className="italic font-light text-[var(--color-accent)]">
              {config.hero.connector || '&'}
            </span>{' '}
            {config.hero.secondaryName}
          </h1>
          <p className="mt-4 max-w-lg mx-auto text-sm leading-relaxed text-[var(--color-muted)]">
            {config.hero.subtitle}
          </p>

          {/* Gothic Cathedral Arch Couple Frame */}
          <div className="mt-8 mx-auto max-w-sm overflow-hidden rounded-t-[200px] rounded-b-2xl border-2 border-[var(--color-accent)]/40 bg-[var(--color-surface)] p-2.5 shadow-xl">
            <div className="overflow-hidden rounded-t-[190px] rounded-b-xl aspect-[4/5]">
              <img
                src={config.hero.backgroundImage}
                alt={config.hero.primaryName}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <p className="mt-6 font-serif-display text-xl">{config.hero.displayDate}</p>
          <p className="text-xs text-[var(--color-muted)]">{config.hero.displayTime}</p>

          <div className="mt-6">
            <SaveOurDatePill config={config} />
          </div>
        </section>

        {/* Ceremony & Reception Cards */}
        {config.schedule.enabled && (
          <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
              ORDER OF SERVICE
            </p>
            <h2 className="mt-2 font-serif-display text-3xl">{config.schedule.title}</h2>
            <div className="mt-7 grid grid-cols-1 @sm:grid-cols-2 gap-4">
              {config.schedule.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left shadow-xs"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
                    {item.time}
                  </span>
                  <h3 className="mt-1.5 font-serif-display text-xl">{item.title}</h3>
                  <p className="text-xs font-medium text-[var(--color-muted)] mt-0.5">
                    {item.location}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chapel Masonry Photo Grid (matching 09-chapel-vows row-span-2 grid!) */}
        {config.gallery.enabled && config.gallery.photos.length > 0 && (
          <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
              CHERISHED MOMENTS
            </p>
            <h2 className="mt-2 font-serif-display text-3xl">{config.gallery.title}</h2>
            <div className="mt-6 grid grid-cols-2 auto-rows-[150px] @sm:auto-rows-[180px] gap-3">
              {config.gallery.photos.map((p, idx) => (
                <div
                  key={p.id}
                  className={`overflow-hidden rounded-2xl border border-[var(--color-border)] shadow-sm ${
                    idx % 3 === 0 ? 'row-span-2' : ''
                  }`}
                >
                  <img
                    src={p.src}
                    alt={p.alt || p.caption}
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        <DressCodePaletteBlock config={config} />
        <VenueMapBlock config={config} />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    );
  }

  /* ==================== MANDALAA LOTUS BILINGUAL (සිං / EN) & KANDYAN HERITAGE SUITE ==================== */
  const si = isMandalaaSignature && lang === 'si';

  return (
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      {/* Floating සිං | EN Toggle for Mandalaa Lotus Signature */}
      {isMandalaaSignature && (
        <div className="sticky top-3 z-30 flex justify-end px-4 pt-2 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-surface)]/95 p-1 shadow-md backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setMandalaLang('si')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                lang === 'si'
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'text-[var(--color-accent)]'
              }`}
            >
              සිං
            </button>
            <button
              type="button"
              onClick={() => setMandalaLang('en')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                lang === 'en'
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'text-[var(--color-accent)]'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      )}

      {/* Hero with Rotating Sacred Lotus Mandala Halo */}
      <section className="relative py-14 px-5 @sm:px-8 max-w-xl mx-auto text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none mx-auto mb-4 h-36 w-36 text-[var(--color-accent)]/55"
        >
          <svg viewBox="0 0 240 240" className="h-full w-full" fill="none" stroke="currentColor">
            <circle cx="120" cy="120" r="110" strokeWidth="1.2" strokeDasharray="3 4" />
            <circle cx="120" cy="120" r="88" strokeWidth="1.2" />
            <circle cx="120" cy="120" r="46" strokeWidth="1" />
            {Array.from({ length: 16 }).map((_, i) => (
              <path
                key={i}
                d="M120 16 C128 38, 128 58, 120 72 C112 58, 112 38, 120 16 Z"
                strokeWidth="1.1"
                transform={`rotate(${i * 22.5} 120 120)`}
              />
            ))}
          </svg>
        </motion.div>

        <p
          className="text-lg @sm:text-xl font-semibold text-[var(--color-accent)]"
          style={{ fontFamily: "'Noto Serif Sinhala', 'Abhaya Libre', serif" }}
        >
          {si ? 'සාදර ඇරයුමයි !' : config.hero.eyebrow}
        </p>

        <h1
          className="mt-4 text-3xl @sm:text-5xl font-bold leading-tight text-[var(--color-ink)]"
          style={{ fontFamily: paletteFontOrDefault(isMandalaaSignature) }}
        >
          {config.hero.primaryName}
          <span className="block my-1 text-lg font-normal text-[var(--color-accent)]">
            {si ? 'සහ' : config.hero.connector || '&'}
          </span>
          {config.hero.secondaryName}
        </h1>

        <p className="mt-5 text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)] max-w-md mx-auto">
          {si
            ? 'දෙපාර්ශවයේ දෙමාපියන්ගේ ආශිර්වාදය මැද චාරිත්‍රානුකූලව අතිනත ගැනීමේ ප්‍රීතිය නිමිත්තෙන් පැවැත්වෙන මංගල උත්සවයට ඔබව ගෞරවයෙන් ආරාධනා කරන්නෙමු.'
            : config.hero.subtitle}
        </p>

        {/* Arched Couple Portrait */}
        <div className="mt-8 mx-auto max-w-xs overflow-hidden rounded-t-full rounded-b-2xl border-2 border-[var(--color-accent)]/45 bg-[var(--color-surface)] p-2 shadow-lg">
          <div className="overflow-hidden rounded-t-full rounded-b-xl aspect-[4/5]">
            <img
              src={config.hero.backgroundImage}
              alt={config.hero.primaryName}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Giant Stacked Date Card Matching 07-mandalaa-lotus */}
        <div className="mt-9 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] py-7 px-6 shadow-xs">
          <p className="text-sm font-semibold tracking-[0.26em] text-[var(--color-muted)]">
            {yearStr}
          </p>
          <p className="mt-1 font-serif-display text-2xl font-bold text-[var(--color-accent)]">
            {monthEn}
          </p>
          <p className="my-1 font-serif-display text-5xl font-bold text-[var(--color-ink)]">
            {dayStr}
          </p>
          <p className="text-xs text-[var(--color-muted)]">{config.hero.displayTime}</p>
          <p className="mt-2 text-xs font-semibold text-[var(--color-ink)]">
            {config.venue.name}
          </p>
        </div>

        {/* Countdown */}
        <div className="mt-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-muted)]">
            COUNTDOWN
          </p>
          <h2 className="mt-1 font-serif-display text-2xl font-bold text-[var(--color-accent)]">
            {si ? 'සුබ මොහොත එළඹෙන තුරු' : 'Until the Auspicious Hour'}
          </h2>
          <div className="mt-4 grid grid-cols-4 gap-2.5">
            {[
              { v: cd.days, l: si ? 'දින' : 'DAYS' },
              { v: cd.hours, l: si ? 'පැය' : 'HOURS' },
              { v: cd.minutes, l: si ? 'මිනිත්තු' : 'MIN' },
              { v: cd.seconds, l: si ? 'තත්පර' : 'SEC' },
            ].map((item) => (
              <div
                key={item.l}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3.5 px-2 shadow-xs"
              >
                <span className="block font-serif-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </span>
                <span className="mt-0.5 block text-[10px] text-[var(--color-muted)]">
                  {item.l}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Details / Nakath Timings */}
      {config.schedule.enabled && (
        <section className="py-10 px-5 @sm:px-8 max-w-xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-muted)]">
            EVENT DETAILS
          </p>
          <h2 className="mt-1 font-serif-display text-2xl font-bold text-[var(--color-accent)]">
            {si ? 'උත්සව විස්තර සහ පෝරුවේ චාරිත්‍ර' : config.schedule.title}
          </h2>
          <div className="mt-6 space-y-3.5">
            {config.schedule.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left shadow-xs"
              >
                <span className="text-xs font-bold text-[var(--color-accent)]">{item.time}</span>
                <h3 className="mt-1 font-serif-display text-lg font-semibold">{item.title}</h3>
                <p className="text-xs text-[var(--color-muted)] mt-1">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <SaveOurDatePill
              config={config}
              label={si ? 'දිනය සුරකින්න' : 'Save Our Date'}
              sublabel={si ? 'ඔබගේ දින දර්ශනයට එක් කරන්න' : 'Add to your calendar'}
            />
          </div>
        </section>
      )}

      <DressCodePaletteBlock config={config} />
      <InteractiveCarouselGallery config={config} />
      <VenueMapBlock config={config} />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}

function paletteFontOrDefault(isMandalaa: boolean): string {
  return isMandalaa
    ? "'Abhaya Libre', 'Noto Serif Sinhala', Georgia, serif"
    : "'Cormorant Garamond', Georgia, serif";
}
