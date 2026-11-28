import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CalendarPlus, ChevronDown, Download, MapPin } from 'lucide-react';
import type { EventConfig } from '../types/event';
import { useCountdown } from '../hooks/useCountdown';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';

interface HeroSectionProps {
  config: EventConfig;
  guestName: string;
}

export function HeroSection({ config, guestName }: HeroSectionProps) {
  const countdown = useCountdown(config.hero.dateISO);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);

  const googleCalUrl = buildGoogleCalendarUrl(config);

  return (
    <section id="top" className="relative">
      {/* Full-bleed Editorial Hero */}
      <div className="relative min-h-[96vh] flex items-center justify-center overflow-hidden">
        {/* Background Photo */}
        <motion.img
          key={config.hero.backgroundImage}
          src={config.hero.backgroundImage}
          alt={config.meta.pageTitle}
          initial={{ scale: 1.08, opacity: 0.85 }}
          animate={{ scale: 1.0, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Editorial multi-stop scrim for crisp legibility on any photo */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,13,10,0.52) 0%, rgba(16,13,10,0.34) 45%, rgba(16,13,10,0.72) 100%)',
          }}
        />

        {/* Subtle inner architectural hairline frame */}
        <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-white/20 rounded-sm" />

        {/* Center Content */}
        <div className="relative z-10 mx-auto max-w-4xl px-6 pt-28 pb-20 text-center text-white">
          {guestName && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 inline-flex items-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-4 py-1 text-xs tracking-[0.18em] uppercase"
            >
              Warmly welcoming {guestName}
            </motion.div>
          )}

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-xs sm:text-sm tracking-[0.34em] uppercase text-white/85"
          >
            {config.hero.eyebrow}
          </motion.p>

          {/* Names */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1 }}
            className="mt-5 font-serif-display text-5xl sm:text-7xl md:text-8xl font-light tracking-tight leading-[1.04]"
          >
            <span>{config.hero.primaryName}</span>
            {config.hero.secondaryName.trim() && (
              <>
                <span className="font-script mx-3 sm:mx-5 text-4xl sm:text-6xl md:text-7xl text-[#ebd2ae] font-normal">
                  {config.hero.connector || '&'}
                </span>
                <span>{config.hero.secondaryName}</span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2 }}
            className="mx-auto mt-6 max-w-xl text-sm sm:text-base font-light leading-relaxed text-white/90"
          >
            {config.hero.subtitle}
          </motion.p>

          {/* Date & Location Pill */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3 }}
            className="mt-8 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full border border-white/25 bg-black/30 backdrop-blur-md px-6 py-2.5 text-xs sm:text-sm tracking-[0.12em] uppercase"
          >
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#ebd2ae]" />
              {config.hero.displayDate}
            </span>
            <span className="hidden sm:inline text-white/40">•</span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#ebd2ae]" />
              {config.hero.locationShort}
            </span>
          </motion.div>

          {/* Live Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.4 }}
            className="mt-10"
          >
            {countdown.status === 'upcoming' ? (
              <div className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-4">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Minutes', value: countdown.minutes },
                  { label: 'Seconds', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border border-white/20 bg-black/30 backdrop-blur-md py-3.5 px-2"
                  >
                    <div className="font-serif-display text-2xl sm:text-4xl font-light tabular-nums">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="mt-1 text-[10px] tracking-[0.22em] uppercase text-white/75">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="inline-flex items-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md px-6 py-2.5 text-xs tracking-[0.22em] uppercase">
                {countdown.status === 'today'
                  ? 'Today is the celebration!'
                  : 'Thank you for celebrating with us'}
              </div>
            )}
          </motion.div>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            {config.rsvp.enabled && (
              <a
                href="#rsvp"
                className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#1f1b16] transition-all hover:bg-[#ebd2ae] shadow-lg"
              >
                RSVP Online
              </a>
            )}

            {/* Add to Calendar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCalendarMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/30 backdrop-blur-md px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition-all hover:bg-white/20 cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Save the Date
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {calendarMenuOpen && (
                <div
                  onMouseLeave={() => setCalendarMenuOpen(false)}
                  className="absolute left-1/2 -translate-x-1/2 mt-2 w-56 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-left text-[var(--color-ink)] shadow-2xl z-30"
                >
                  <a
                    href={googleCalUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setCalendarMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-medium hover:bg-[var(--color-surface-alt)] transition-colors"
                  >
                    <Calendar className="h-4 w-4 text-[var(--color-accent)]" />
                    Add to Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      downloadIcsFile(config);
                      setCalendarMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-medium hover:bg-[var(--color-surface-alt)] transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[var(--color-accent)]" />
                    Download .ics (Apple / Outlook)
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <a
          href={config.story.enabled ? '#story' : '#schedule'}
          aria-label="Scroll to invitation details"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/75 hover:text-white transition-colors flex flex-col items-center gap-1"
        >
          <span className="text-[10px] tracking-[0.28em] uppercase">Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </a>
      </div>

      {/* Editorial Quote Ribbon */}
      {config.hero.quote && (
        <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]/65 py-12 sm:py-16 px-6 text-center">
          <div className="mx-auto max-w-2xl">
            <p className="font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)] leading-relaxed">
              {config.hero.quote}
            </p>
            {config.hero.quoteAuthor && (
              <p className="mt-3 text-xs tracking-[0.26em] uppercase text-[var(--color-accent)]">
                — {config.hero.quoteAuthor}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

