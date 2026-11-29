import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Calendar, CalendarPlus, ChevronDown, Download } from 'lucide-react';
import { THEME_PALETTES } from '../config/presets';
import { resolveThemeArtwork, THEME_CARD_TEXTURES } from '../config/themeArtworks';
import type { EventConfig, LayoutVariant } from '../types/event';
import { useCountdown } from '../hooks/useCountdown';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';
import { BotanicalDivider, CornerFlourish } from './Ornament';

interface HeroSectionProps {
  config: EventConfig;
  guestName: string;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

function parseDateSegments(dateISO: string, fallbackDate: string, fallbackTime: string) {
  const dt = new Date(dateISO);
  if (Number.isNaN(dt.getTime())) {
    return {
      weekday: 'DAY',
      month: 'DATE',
      dayNum: fallbackDate,
      year: '',
      time: fallbackTime || '',
    };
  }
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase(),
    month: dt.toLocaleDateString('en-US', { month: 'long' }).toUpperCase(),
    dayNum: String(dt.getDate()),
    year: String(dt.getFullYear()),
    time:
      fallbackTime ||
      dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toUpperCase(),
  };
}

function CountdownAndActions({
  config,
  variant = 'surface',
}: {
  config: EventConfig;
  variant?: 'glass-dark' | 'surface';
}) {
  const countdown = useCountdown(config.hero.dateISO);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const googleCalUrl = buildGoogleCalendarUrl(config);
  const isDarkHero = variant === 'glass-dark';

  return (
    <>
      <div className="mt-8">
        {countdown.status === 'upcoming' ? (
          <div
            className={`inline-grid grid-cols-4 divide-x rounded-2xl border px-2 py-3 sm:px-4 sm:py-4 ${
              isDarkHero
                ? 'divide-white/20 border-white/20 bg-black/25 backdrop-blur-md text-white'
                : 'divide-[var(--color-border)] border-[var(--color-border)] bg-[var(--color-surface)]/85 shadow-sm text-[var(--color-ink)]'
            }`}
          >
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((unit) => (
              <div key={unit.label} className="px-3 sm:px-5 text-center">
                <div className="font-serif-display text-2xl sm:text-4xl font-light tabular-nums">
                  {String(unit.value).padStart(2, '0')}
                </div>
                <div
                  className={`mt-1 text-[9px] sm:text-[10px] tracking-[0.24em] uppercase ${
                    isDarkHero ? 'text-white/70' : 'text-[var(--color-muted)]'
                  }`}
                >
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`inline-flex items-center rounded-full border px-6 py-2.5 text-xs tracking-[0.24em] uppercase ${
              isDarkHero
                ? 'border-white/30 bg-white/15 backdrop-blur-md text-white'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
            }`}
          >
            {countdown.status === 'today'
              ? 'Today We Celebrate Together'
              : 'Forever Grateful You Celebrated With Us'}
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
        {config.rsvp.enabled && (
          <a
            href="#rsvp"
            className={`inline-flex items-center justify-center rounded-full px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] transition-all shadow-md ${
              isDarkHero
                ? 'bg-[#f8f3eb] text-[#1f1b16] hover:bg-[#ebd4b0]'
                : 'bg-[var(--color-ink)] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white'
            }`}
          >
            Kindly Respond
          </a>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setCalendarMenuOpen((o) => !o)}
            className={`inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-all cursor-pointer ${
              isDarkHero
                ? 'border-white/35 bg-white/10 backdrop-blur-md text-white hover:bg-white/20'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent)]'
            }`}
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            Save the Date
            <ChevronDown className="h-3.5 w-3.5 opacity-80" />
          </button>

          <AnimatePresence>
            {calendarMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                onMouseLeave={() => setCalendarMenuOpen(false)}
                className="absolute left-1/2 -translate-x-1/2 mt-2 w-60 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-left text-[var(--color-ink)] shadow-2xl z-30"
              >
                <a
                  href={googleCalUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setCalendarMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium hover:bg-[var(--color-surface-alt)] transition-colors"
                >
                  <Calendar className="h-4 w-4 text-[var(--color-accent)]" />
                  Google Calendar
                </a>
                <button
                  type="button"
                  onClick={() => {
                    downloadIcsFile(config);
                    setCalendarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium hover:bg-[var(--color-surface-alt)] transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[var(--color-accent)]" />
                  Apple / Outlook (.ics)
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

function EpigraphBlock({ config }: { config: EventConfig }) {
  if (!config.hero.quote) return null;
  return (
    <div className="relative py-16 sm:py-22 px-6 paper-grain border-b border-[var(--color-border)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
        className="mx-auto max-w-2xl text-center"
      >
        <BotanicalDivider className="mb-8" />
        <p className="font-serif-display italic text-2xl sm:text-4xl font-light text-[var(--color-ink)] leading-relaxed">
          {config.hero.quote}
        </p>
        {config.hero.quoteAuthor && (
          <p className="mt-5 text-[11px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
            — {config.hero.quoteAuthor}
          </p>
        )}
      </motion.div>
    </div>
  );
}

export function HeroSection({ config, guestName }: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const artwork = resolveThemeArtwork(config);
  const layout: LayoutVariant =
    config.layoutVariant ?? palette.layoutVariant ?? 'classic-editorial';

  const guestPill = guestName ? (
    <div className="mb-4">
      <span className="inline-block rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/50 px-5 py-1 font-serif-display italic text-base sm:text-lg text-[var(--color-ink)]">
        Dearest {guestName}
      </span>
    </div>
  ) : null;

  /* ==================== 1. BEERALU LETTERPRESS CALENDAR CARD ==================== */
  if (layout === 'beeralu-letterpress') {
    const seg = parseDateSegments(
      config.hero.dateISO,
      config.hero.displayDate,
      config.hero.displayTime
    );
    const frameTex = artwork.heroTextureUrl ?? THEME_CARD_TEXTURES.beeraluLaceFrame;
    return (
      <section id="top" className="relative">
        <div className="relative min-h-[100svh] flex items-center justify-center px-3 sm:px-8 py-12 sm:py-16 bg-[var(--color-bg)] paper-grain overflow-hidden">
          {/* Blurred ambient lace flatlay behind card on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-0 bg-cover bg-center scale-110 opacity-30 blur-2xl"
            style={{ backgroundImage: `url(${frameTex})` }}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
            className="relative z-10 w-full max-w-[680px] rounded-2xl shadow-[0_32px_90px_-18px_rgba(32,24,18,0.28)] overflow-hidden text-center"
            style={{
              backgroundImage: `url(${frameTex})`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
            }}
          >
            {/* Letterpress text sits well inside the handmade cotton mat inside the Beeralu lace rim */}
            <div className="px-[15%] sm:px-[16.5%] py-20 sm:py-24">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-accent)]/60 bg-[#faf7f2]/85 font-serif-display text-base tracking-[0.18em] text-[var(--color-accent)] shadow-xs">
                {config.footer.monogram}
              </div>

              {guestPill}

              <p className="text-[11px] tracking-[0.3em] uppercase text-[var(--color-accent)] font-semibold">
                {config.hero.eyebrow}
              </p>

              {/* Portrait Oval Cameo */}
              <div className="mx-auto my-5 w-32 h-40 sm:w-40 sm:h-48 rounded-full p-1.5 border border-[var(--color-accent)]/55 bg-[#faf7f2] overflow-hidden shadow-md">
                <img
                  src={config.hero.backgroundImage}
                  alt={config.meta.pageTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <h1 className="gold-foil-heading font-serif-display text-4xl sm:text-5xl font-light tracking-wide text-[var(--color-ink)]">
                {config.hero.primaryName}
                {config.hero.secondaryName && (
                  <>
                    <span className="font-script mx-2.5 text-3xl sm:text-5xl text-[var(--color-accent)]">
                      {config.hero.connector || '&'}
                    </span>
                    {config.hero.secondaryName}
                  </>
                )}
              </h1>

              <p className="mx-auto mt-3.5 max-w-md text-xs sm:text-sm leading-relaxed text-[var(--color-muted)]">
                {config.hero.subtitle}
              </p>

              {/* Signature Split Calendar Date Grid */}
              <div className="mx-auto mt-7 max-w-md border-y border-[var(--color-border)] py-3.5 grid grid-cols-3 items-center divide-x divide-[var(--color-border)] text-[var(--color-ink)]">
                <div className="px-2 text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase">
                  {seg.weekday}
                </div>
                <div className="px-2">
                  <div className="text-[9px] sm:text-[10px] tracking-[0.24em] uppercase text-[var(--color-accent)]">
                    {seg.month}
                  </div>
                  <div className="font-serif-display text-3xl sm:text-4xl font-semibold leading-none my-0.5">
                    {seg.dayNum}
                  </div>
                  <div className="text-[9px] sm:text-[10px] tracking-[0.24em] text-[var(--color-muted)]">
                    {seg.year}
                  </div>
                </div>
                <div className="px-2 text-[10px] sm:text-xs font-semibold tracking-[0.18em] uppercase">
                  {seg.time}
                </div>
              </div>

              <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-[var(--color-muted)]">
                {config.venue.name} · {config.hero.locationShort}
              </p>

              <CountdownAndActions config={config} variant="surface" />
            </div>
          </motion.div>
        </div>
        <EpigraphBlock config={config} />
      </section>
    );
  }

  /* ==================== 2. LOTUS MANDALA / GOLDEN PEONY STATIONERY ==================== */
  if (layout === 'lotus-mandala') {
    const sheetTex =
      artwork.heroTextureUrl ??
      (artwork.isPeony
        ? THEME_CARD_TEXTURES.goldenPeony
        : THEME_CARD_TEXTURES.lotusMandala);
    return (
      <section id="top" className="relative">
        <div className="relative min-h-[100svh] flex items-center justify-center px-3 sm:px-8 py-12 sm:py-16 bg-[var(--color-bg)] paper-grain overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-0 bg-cover bg-center scale-110 opacity-30 blur-2xl"
            style={{ backgroundImage: `url(${sheetTex})` }}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
            className="relative z-10 mx-auto max-w-[660px] w-full rounded-2xl shadow-[0_32px_90px_-18px_rgba(32,24,18,0.28)] border border-[var(--color-accent)]/35 overflow-hidden text-center"
            style={{
              backgroundImage: `url(${sheetTex})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Delicate radial reading scrim keeps champagne borders/peonies crisp around center */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: artwork.isDarkSurface
                  ? 'radial-gradient(circle at 50% 52%, rgba(12,16,18,0.52) 0%, rgba(12,16,18,0.22) 72%)'
                  : 'radial-gradient(circle at 50% 52%, rgba(255,252,246,0.82) 0%, rgba(255,252,246,0.48) 58%, transparent 86%)',
              }}
            />

            <div className="relative z-10 px-6 sm:px-14 py-14 sm:py-20">
              <div className="mx-auto mb-4 inline-flex flex-col items-center">
                <span className="font-serif-display text-sm tracking-[0.3em] text-[var(--color-accent)] font-semibold">
                  {config.footer.monogram}
                </span>
                <span className="mt-2 h-4 w-px bg-[var(--color-accent)]/45" />
              </div>

              {guestPill}

              <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                {config.hero.eyebrow}
              </p>

              <h1 className="gold-foil-heading mt-3.5 font-serif-display text-4xl sm:text-6xl font-light text-[var(--color-ink)] leading-[1.06]">
                {config.hero.primaryName}
                {config.hero.secondaryName && (
                  <>
                    <span className="font-script block sm:inline mx-2.5 text-4xl sm:text-5xl text-[var(--color-accent)]">
                      {config.hero.connector || '&'}
                    </span>
                    {config.hero.secondaryName}
                  </>
                )}
              </h1>

              <BotanicalDivider className="my-5" />

              {/* Framed Cathedral Arch Cameo Portrait */}
              <div className="relative mx-auto my-5 w-48 sm:w-56 aspect-[3/4] rounded-t-full border-2 border-[var(--color-accent)]/55 p-2 bg-[var(--color-surface)]/95 shadow-xl">
                <div className="h-full w-full rounded-t-full overflow-hidden border border-[var(--color-accent)]/25">
                  <img
                    src={config.hero.backgroundImage}
                    alt={config.meta.pageTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <p className="mx-auto mt-4 max-w-lg font-serif-display italic text-base sm:text-xl text-[var(--color-ink)]/85">
                {config.hero.subtitle}
              </p>

              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-6 py-2 text-xs tracking-[0.22em] uppercase text-[var(--color-ink)] shadow-xs">
                <span>{config.hero.displayDate}</span>
                <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
                <span>{config.hero.locationShort}</span>
              </div>

              <CountdownAndActions
                config={config}
                variant={artwork.isDarkSurface ? 'glass-dark' : 'surface'}
              />
            </div>
          </motion.div>
        </div>
        <EpigraphBlock config={config} />
      </section>
    );
  }

  /* ==================== 3. MUHURTHAM / HERITAGE MURAL STORY SCROLL (INVITATION.LK INSPIRED) ==================== */
  if (layout === 'heritage-mural') {
    const gopuramScene = artwork.heroTextureUrl ?? THEME_CARD_TEXTURES.muhurthamGopuram;
    return (
      <section id="top" className="relative">
        <div className="relative min-h-[100svh] flex items-center justify-center px-2 sm:px-6 py-10 sm:py-14 bg-[#f5e7d2] overflow-hidden">
          {/* Desktop blurred ambient surround matching Muhurtham scene palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-0 bg-cover bg-center scale-110 opacity-55 blur-2xl"
            style={{ backgroundImage: `url(${gopuramScene})` }}
          />

          {/* Centered Story Scroll Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: EASE_EDITORIAL }}
            className="relative z-10 mx-auto w-full md:w-[min(640px,92vw)] min-h-[82svh] rounded-3xl overflow-hidden border border-[#d6b372]/55 shadow-[0_36px_96px_-18px_rgba(62,36,12,0.42)] flex flex-col justify-end text-center"
            style={{
              backgroundImage: `url(${gopuramScene})`,
              backgroundSize: 'cover',
              backgroundPosition: 'top center',
            }}
          >
            {/* Soft golden parchment scrim blending lower gopuram mist cleanly for razor-sharp serif typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(253, 248, 238, 0.96) 28%, rgba(253, 248, 238, 0.86) 52%, rgba(253, 248, 238, 0.25) 72%, rgba(253, 248, 238, 0.04) 100%)',
              }}
            />

            {/* Traditional Flanking Kuthu Vilakku Oil Lamps */}
            <img
              src={THEME_CARD_TEXTURES.muhurthamVilakku}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-1 sm:left-3 w-14 sm:w-20 opacity-95 drop-shadow-[0_10px_18px_rgba(60,30,10,0.3)] select-none z-20"
            />
            <img
              src={THEME_CARD_TEXTURES.muhurthamVilakku}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-1 sm:right-3 w-14 sm:w-20 opacity-95 -scale-x-100 drop-shadow-[0_10px_18px_rgba(60,30,10,0.3)] select-none z-20"
            />

            {/* Typography Overlay in the Open Morning Mist */}
            <div className="relative z-10 px-6 sm:px-14 pt-48 sm:pt-56 pb-10 sm:pb-12">
              {guestPill}

              <p className="text-[11px] font-semibold tracking-[0.34em] uppercase text-[var(--color-accent)]">
                {config.hero.eyebrow}
              </p>

              {/* Subtle Medallion Portrait Badge */}
              <div className="mx-auto my-4 h-24 w-24 sm:h-28 sm:w-28 rounded-full overflow-hidden border-2 border-[#d1a453] p-1 bg-[#fdf8ee] shadow-lg">
                <img
                  src={config.hero.backgroundImage}
                  alt={config.meta.pageTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <h1 className="gold-foil-heading mt-2 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.hero.primaryName}
                {config.hero.secondaryName && (
                  <>
                    <span className="font-script mx-2.5 text-4xl sm:text-5xl text-[var(--color-accent)]">
                      {config.hero.connector || '&'}
                    </span>
                    {config.hero.secondaryName}
                  </>
                )}
              </h1>

              <BotanicalDivider className="my-4" />

              <p className="mx-auto max-w-md font-serif-display italic text-base sm:text-lg text-[var(--color-muted)]">
                {config.hero.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[var(--color-ink)] font-semibold">
                <span>{config.hero.displayDate}</span>
                <span>·</span>
                <span>{config.hero.displayTime}</span>
                <span>·</span>
                <span>{config.hero.locationShort}</span>
              </div>

              <div className="px-6 sm:px-12">
                <CountdownAndActions config={config} variant="surface" />
              </div>
            </div>
          </motion.div>
        </div>
        <EpigraphBlock config={config} />
      </section>
    );
  }

  /* ==================== 4. ROYAL SILK / FLORENTINE VELVET ARCH SPLIT ==================== */
  if (layout === 'cathedral-arch' || layout === 'royal-split') {
    const isDark = palette.mode === 'dark';
    const isPill = palette.cardShape === 'pill';
    const richTexture = artwork.heroTextureUrl;
    return (
      <section id="top" className="relative">
        <div className="relative min-h-[100svh] flex items-center justify-center px-3 sm:px-8 py-14 bg-[var(--color-bg)] paper-grain overflow-hidden">
          {richTexture ? (
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-0 bg-cover bg-center scale-110 opacity-35 blur-2xl"
              style={{ backgroundImage: `url(${richTexture})` }}
            />
          ) : (
            <img
              src={config.hero.backgroundImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.06] blur-[1px]"
            />
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
            className={`relative z-10 mx-auto max-w-5xl w-full stationery-card p-8 sm:p-14 overflow-hidden shadow-[0_34px_95px_-20px_rgba(0,0,0,0.55)] ${
              isPill ? 'rounded-[3rem]' : 'rounded-2xl'
            }`}
            style={
              richTexture
                ? {
                    backgroundImage: `url(${richTexture})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          >
            {richTexture && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isDark
                    ? 'radial-gradient(circle at 45% 50%, rgba(10,12,16,0.48), rgba(8,10,14,0.28))'
                    : 'radial-gradient(circle at 45% 50%, rgba(255,252,246,0.72), rgba(255,252,246,0.42))',
                }}
              />
            )}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Typographic Column */}
              <div className="lg:col-span-6 text-center lg:text-left space-y-4">
                {guestPill}
                <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                  <span>{config.footer.monogram}</span>
                  <span>·</span>
                  <span>{config.hero.eyebrow}</span>
                </div>

                <h1 className="gold-foil-heading font-serif-display text-5xl sm:text-6xl font-light text-[var(--color-ink)] leading-[1.05]">
                  <span className="block">{config.hero.primaryName}</span>
                  {config.hero.secondaryName && (
                    <>
                      <span className="font-script text-4xl sm:text-5xl text-[var(--color-accent)] mx-2">
                        {config.hero.connector || '&'}
                      </span>
                      <span className="block sm:inline">{config.hero.secondaryName}</span>
                    </>
                  )}
                </h1>

                <p className="font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)] leading-relaxed">
                  {config.hero.subtitle}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs tracking-[0.24em] uppercase text-[var(--color-ink)]">
                  <span>{config.hero.displayDate}</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
                  <span>{config.hero.displayTime}</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
                  <span>{config.hero.locationShort}</span>
                </div>

                {/* Signature Three-Column Triptych Bar (The Date | The Time | Forever) */}
                <div className="mt-4 grid grid-cols-3 border-y border-[var(--color-border)] py-3 text-center">
                  <div className="px-2">
                    <div className="text-[9px] tracking-[0.22em] uppercase text-[var(--color-accent)]">
                      The Date
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--color-ink)] truncate">
                      {config.hero.displayDate}
                    </div>
                  </div>
                  <div className="px-2 border-x border-[var(--color-border)]">
                    <div className="text-[9px] tracking-[0.22em] uppercase text-[var(--color-accent)]">
                      The Time
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--color-ink)] truncate">
                      {config.hero.displayTime || 'Ceremony'}
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="text-[9px] tracking-[0.22em] uppercase text-[var(--color-accent)]">
                      Forever
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--color-ink)] truncate">
                      {config.hero.locationShort}
                    </div>
                  </div>
                </div>

                <div className="lg:text-left text-center">
                  <CountdownAndActions
                    config={config}
                    variant={isDark ? 'glass-dark' : 'surface'}
                  />
                </div>
              </div>

              {/* Arched / Sculpted Portrait Column */}
              <div className="lg:col-span-6 flex justify-center">
                <div
                  className={`relative w-full max-w-sm aspect-[3/4] p-2.5 border-2 border-[var(--color-accent)]/45 bg-[var(--color-surface-alt)] shadow-2xl ${
                    isPill
                      ? 'rounded-[3rem]'
                      : layout === 'cathedral-arch'
                        ? 'rounded-t-full rounded-b-2xl'
                        : 'rounded-[2rem]'
                  }`}
                >
                  <img
                    src={config.hero.backgroundImage}
                    alt={config.meta.pageTitle}
                    className={`h-full w-full object-cover ${
                      isPill
                        ? 'rounded-[2.5rem]'
                        : layout === 'cathedral-arch'
                          ? 'rounded-t-full rounded-b-xl'
                          : 'rounded-[1.6rem]'
                    }`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        <EpigraphBlock config={config} />
      </section>
    );
  }

  /* ==================== 5. VELVET CURTAIN ROYAL STAGE (EMBOSSED COUTURE VELVET) ==================== */
  if (layout === 'velvet-curtain') {
    const initials = [config.hero.primaryName[0], config.hero.secondaryName[0]]
      .filter(Boolean)
      .join(' ✦ ');
    const velvetTex = artwork.heroTextureUrl ?? THEME_CARD_TEXTURES.burgundyVelvet;
    return (
      <section id="top" className="relative">
        <div className="relative min-h-[100svh] flex items-center justify-center px-3 sm:px-8 py-14 bg-[var(--color-bg)] overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-0 bg-cover bg-center scale-110 opacity-40 blur-2xl"
            style={{ backgroundImage: `url(${velvetTex})` }}
          />

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE_EDITORIAL }}
            className="relative z-10 mx-auto max-w-[680px] w-full rounded-2xl border border-[var(--color-accent)]/40 px-6 sm:px-14 py-14 sm:py-18 text-center text-[var(--color-ink)] shadow-[0_36px_96px_-18px_rgba(0,0,0,0.65)] overflow-hidden"
            style={{
              backgroundImage: `url(${velvetTex})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(12,6,10,0.42), rgba(8,4,8,0.22))',
              }}
            />

            <div className="relative z-10">
              <div className="mb-4 text-xs tracking-[0.42em] uppercase text-[var(--color-accent)] font-semibold">
                {initials || config.footer.monogram}
              </div>
              {guestPill}
              <p className="text-[11px] tracking-[0.36em] uppercase text-[var(--color-muted)]">
                {config.hero.eyebrow}
              </p>

              <h1 className="gold-foil-heading mt-4 font-serif-display text-4xl sm:text-6xl font-light tracking-wider uppercase">
                {config.hero.primaryName}
                {config.hero.secondaryName && (
                  <>
                    <span className="font-script block sm:inline normal-case mx-3 text-4xl sm:text-5xl text-[var(--color-accent)]">
                      {config.hero.connector || '&'}
                    </span>
                    {config.hero.secondaryName}
                  </>
                )}
              </h1>

              <div className="mx-auto my-7 w-56 sm:w-64 aspect-[4/5] rounded-t-full border-2 border-[var(--color-accent)]/60 p-2 bg-[var(--color-surface)] shadow-2xl">
                <img
                  src={config.hero.backgroundImage}
                  alt={config.meta.pageTitle}
                  className="h-full w-full rounded-t-full object-cover"
                />
              </div>

              <p className="mx-auto max-w-lg font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)]">
                {config.hero.subtitle}
              </p>

              <p className="mt-4 text-xs tracking-[0.28em] uppercase text-[var(--color-accent)]">
                {config.hero.displayDate} · {config.hero.locationShort}
              </p>

              <CountdownAndActions config={config} variant="glass-dark" />
            </div>
          </motion.div>
        </div>
        <EpigraphBlock config={config} />
      </section>
    );
  }

  /* ==================== 6. CLASSIC FULL-BLEED EDITORIAL PARALLAX HERO ==================== */
  return (
    <section id="top" className="relative">
      <div
        ref={heroRef}
        className="relative min-h-[100svh] flex items-center justify-center overflow-hidden"
      >
        <motion.img
          key={config.hero.backgroundImage}
          src={config.hero.backgroundImage}
          alt={config.meta.pageTitle}
          style={{ y: imageY, scale: imageScale }}
          initial={{ scale: 1.1, opacity: 0.8 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 2.1, ease: EASE_EDITORIAL }}
          className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(14,11,9,0.22) 0%, rgba(14,11,9,0.58) 100%), linear-gradient(180deg, rgba(14,11,9,0.48) 0%, rgba(14,11,9,0.25) 45%, rgba(14,11,9,0.78) 100%)',
          }}
        />

        <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-white/22">
          <div className="absolute inset-1.5 border border-white/10" />
          <CornerFlourish position="tl" />
          <CornerFlourish position="tr" />
          <CornerFlourish position="bl" />
          <CornerFlourish position="br" />
        </div>

        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative z-10 mx-auto max-w-4xl px-6 py-24 text-center text-white"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
            className="mb-6 inline-flex flex-col items-center"
          >
            <span className="font-serif-display text-sm sm:text-base tracking-[0.32em] text-[#ebd4b0]">
              {config.footer.monogram}
            </span>
            <span className="mt-2 h-5 w-px bg-white/35" />
          </motion.div>

          {guestName && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EASE_EDITORIAL }}
              className="mb-4"
            >
              <span className="inline-block rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-5 py-1 font-serif-display italic text-base sm:text-lg text-white/95">
                Dearest {guestName}
              </span>
            </motion.div>
          )}

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: EASE_EDITORIAL }}
            className="text-[11px] sm:text-xs tracking-[0.38em] uppercase text-white/85"
          >
            {config.hero.eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.22, ease: EASE_EDITORIAL }}
            className="mt-5 font-serif-display text-5xl sm:text-7xl md:text-[5.5rem] font-light tracking-tight leading-[1.03]"
          >
            <span className="inline-block">{config.hero.primaryName}</span>
            {config.hero.secondaryName.trim() && (
              <>
                <span className="font-script mx-3 sm:mx-6 text-4xl sm:text-6xl md:text-7xl text-[#ebd4b0] font-normal align-middle">
                  {config.hero.connector || '&'}
                </span>
                <span className="inline-block">{config.hero.secondaryName}</span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.34, ease: EASE_EDITORIAL }}
            className="mx-auto mt-6 max-w-xl font-serif-display italic text-lg sm:text-2xl font-light leading-relaxed text-white/90"
          >
            {config.hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.44, ease: EASE_EDITORIAL }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs tracking-[0.26em] uppercase text-white/90"
          >
            <span>{config.hero.displayDate}</span>
            <span className="hidden sm:inline h-1 w-1 rounded-full bg-[#ebd4b0]" />
            <span>{config.hero.locationShort}</span>
          </motion.div>

          <CountdownAndActions config={config} variant="glass-dark" />
        </motion.div>

        <a
          href={config.story.enabled ? '#story' : '#schedule'}
          aria-label="Continue reading invitation"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/70 hover:text-white transition-colors"
        >
          <span className="text-[9px] tracking-[0.34em] uppercase">Unfold</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-7 w-px bg-gradient-to-b from-white/80 to-transparent"
          />
        </a>
      </div>

      <EpigraphBlock config={config} />
    </section>
  );
}
