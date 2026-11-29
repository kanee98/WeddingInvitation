import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Calendar, CalendarPlus, ChevronDown, Download } from 'lucide-react';
import type { EventConfig } from '../types/event';
import { useCountdown } from '../hooks/useCountdown';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';
import { BotanicalDivider, CornerFlourish, HeroBackdropMotif } from './Ornament';

interface HeroSectionProps {
  config: EventConfig;
  guestName: string;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ config, guestName }: HeroSectionProps) {
  const countdown = useCountdown(config.hero.dateISO);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const googleCalUrl = buildGoogleCalendarUrl(config);

  return (
    <section id="top" className="relative">
      {/* Full-bleed Fine-Art Hero Canvas */}
      <div
        ref={heroRef}
        className="relative min-h-[100svh] flex items-center justify-center overflow-hidden"
      >
        {/* Parallax Portrait */}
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

        {/* Editorial Atmospheric Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(14,11,9,0.22) 0%, rgba(14,11,9,0.58) 100%), linear-gradient(180deg, rgba(14,11,9,0.48) 0%, rgba(14,11,9,0.25) 45%, rgba(14,11,9,0.78) 100%)',
          }}
        />

        {/* Bespoke Double Stationery Frame + Corner Flourishes */}
        <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-white/22">
          <div className="absolute inset-1.5 border border-white/10" />
          <CornerFlourish position="tl" />
          <CornerFlourish position="tr" />
          <CornerFlourish position="bl" />
          <CornerFlourish position="br" />
        </div>

        {/* Motif Mandala / Temple / Lace Halo Backdrop */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <HeroBackdropMotif className="w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] text-[#ebd4b0]/22" />
        </div>

        {/* Invitation Suite Centerpiece */}
        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative z-10 mx-auto max-w-4xl px-6 py-24 text-center text-white"
        >
          {/* Top Monogram Seal */}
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

          {/* Masked Editorial Display Names */}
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

          {/* Classical Date & Destination Typography Lockup */}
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

          {/* Fine-Art Minimalist Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.54, ease: EASE_EDITORIAL }}
            className="mt-10"
          >
            {countdown.status === 'upcoming' ? (
              <div className="inline-grid grid-cols-4 divide-x divide-white/20 rounded-2xl border border-white/20 bg-black/25 backdrop-blur-md px-2 py-3 sm:px-4 sm:py-4">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Minutes', value: countdown.minutes },
                  { label: 'Seconds', value: countdown.seconds },
                ].map((unit) => (
                  <div key={unit.label} className="px-4 sm:px-6 text-center">
                    <div className="font-serif-display text-2xl sm:text-4xl font-light tabular-nums text-white">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="mt-1 text-[9px] sm:text-[10px] tracking-[0.26em] uppercase text-white/70">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="inline-flex items-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md px-6 py-2.5 text-xs tracking-[0.24em] uppercase">
                {countdown.status === 'today'
                  ? 'Today We Celebrate Together'
                  : 'Forever Grateful You Celebrated With Us'}
              </div>
            )}
          </motion.div>

          {/* Invitation Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.64, ease: EASE_EDITORIAL }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            {config.rsvp.enabled && (
              <a
                href="#rsvp"
                className="inline-flex items-center justify-center rounded-full bg-[#f8f3eb] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1f1b16] transition-all hover:bg-[#ebd4b0] shadow-lg"
              >
                Kindly Respond
              </a>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setCalendarMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 backdrop-blur-md px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-all hover:bg-white/20 cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[#ebd4b0]" />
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
          </motion.div>
        </motion.div>

        {/* Whisper Scroll Thread */}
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

      {/* Letterpress Epigraph Card */}
      {config.hero.quote && (
        <div className="relative py-20 sm:py-24 px-6 paper-grain border-b border-[var(--color-border)]">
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
      )}
    </section>
  );
}
