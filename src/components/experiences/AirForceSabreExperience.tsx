import { useEffect, useRef, useState } from 'react';
import { animate, stagger, svg } from 'animejs';
import {
  CalendarPlus,
  Compass,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
  Shield,
  Sparkles,
} from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { useCountdown } from '../../hooks/useCountdown';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';
import {
  AnimeAirForceCrest,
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

/**
 * Animated 6-Pair Ceremonial Arch of Sabres framing the couple's portrait.
 */
function CeremonialSabreArchSvg() {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const blades = root.querySelectorAll<SVGGeometryElement>('[data-sabre-blade]');
    if (!blades.length) return;
    const drawables = svg.createDrawable(blades);
    animate(drawables, {
      draw: ['0 0', '0 1'],
      opacity: [0, 0.92],
      delay: stagger(110, { start: 300 }),
      duration: 1350,
      ease: 'outQuart',
    });
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 420 260"
      fill="none"
      className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[116%] max-w-none h-auto z-20 select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sabreSteel" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8CA4C4" stopOpacity="0.4" />
          <stop offset="55%" stopColor="#F5F9FF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      {/* 3 Pairs of Crossed Ceremonial Sabres forming a Cathedral Arch of Honour */}
      {[
        { y1: 230, y2: 34, xIn: 24, xMid: 210 },
        { y1: 185, y2: 18, xIn: 40, xMid: 210 },
        { y1: 140, y2: 6, xIn: 60, xMid: 210 },
      ].map((pair, idx) => (
        <g key={idx}>
          <path
            data-sabre-blade
            d={`M ${pair.xIn} ${pair.y1} Q ${pair.xMid - 48} ${pair.y2 + 42} ${pair.xMid + 18} ${pair.y2}`}
            stroke="url(#sabreSteel)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            data-sabre-blade
            d={`M ${420 - pair.xIn} ${pair.y1} Q ${pair.xMid + 48} ${pair.y2 + 42} ${pair.xMid - 18} ${pair.y2}`}
            stroke="url(#sabreSteel)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx={pair.xIn} cy={pair.y1} r="3" fill="#D4AF37" opacity="0.85" />
          <circle cx={420 - pair.xIn} cy={pair.y1} r="3" fill="#D4AF37" opacity="0.85" />
        </g>
      ))}
    </svg>
  );
}

export function AirForceSabreExperience({ config, guestName, slug }: ExperienceProps) {
  const countdown = useCountdown(config.hero.dateISO);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [calOpen, setCalOpen] = useState(false);
  const bentoRef = useRef<HTMLDivElement | null>(null);

  const chapters = config.story.chapters;
  const activeChapter = chapters[activeChapterIdx] ?? chapters[0];

  // Ensure Kandyan Nilame stock photo never accidentally shows in Air Force suite
  const heroPhoto = config.hero.backgroundImage.includes('kandyan-')
    ? './images/wedding-hero.jpg'
    : config.hero.backgroundImage;

  useEffect(() => {
    const grid = bentoRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll<HTMLElement>('[data-bento-tile]');
    if (!cards.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate(cards, {
            y: [36, 0],
            opacity: [0, 1],
            delay: stagger(95),
            duration: 880,
            ease: 'outExpo',
          });
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(grid);
    return () => obs.disconnect();
  }, []);

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery ||
      `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
  const appleMapsUrl = `https://maps.apple.com/?q=${encodedQuery}`;
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="relative bg-[#061022] text-[#F4F7FC] overflow-x-hidden">
      {/* ==================== 1. CEREMONIAL ARCH OF SABRES DISPATCH HERO ==================== */}
      <section
        id="top"
        className="relative min-h-[100svh] flex flex-col justify-center px-4 @sm:px-8 @lg:px-14 py-16 @lg:py-22 overflow-hidden"
      >
        {/* Multi-depth Starfield & Tactical Compass Meridian Grid */}
        <ScrollDepthParallax
          speed={-35}
          className="pointer-events-none absolute inset-0 opacity-35"
        >
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 32%, rgba(36, 82, 154, 0.52) 0%, transparent 64%), linear-gradient(rgba(212,175,55,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.06) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 64px 64px, 64px 64px',
            }}
          />
        </ScrollDepthParallax>

        {/* Subtle Concentric Compass Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full border border-[#D4AF37]/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[920px] h-[920px] rounded-full border border-dashed border-[#8EA8C8]/10"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <ParallaxTiltCard
            maxTilt={3}
            className="w-full rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#0B1D3A]/95 via-[#08162E]/96 to-[#061124]/98 p-5 @sm:p-9 @lg:p-14 shadow-[0_40px_110px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md"
          >
            {/* Inner Brushed Brass Dress Hairline */}
            <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#D4AF37]/22" />

            {/* Top Command Protocol Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-6 mb-6 border-b border-[#D4AF37]/20 text-[10px] tracking-[0.28em] uppercase text-[#9AB2D1]">
              <span className="inline-flex items-center gap-1.5 text-[#E5C168]">
                <Shield className="h-3.5 w-3.5" /> Ceremonial Wedding Dispatch
              </span>
              <span>ARCH OF SABRES · GUARD OF HONOUR</span>
            </div>

            <div className="relative z-10 grid grid-cols-1 @lg:grid-cols-12 gap-8 @lg:gap-12 items-center">
              {/* Left Protocol & Names Column */}
              <div className="@lg:col-span-7 text-center @lg:text-left space-y-5 min-w-0">
                <div className="flex justify-center @lg:justify-start">
                  <AnimeAirForceCrest className="w-48 @sm:w-60 h-20 @sm:h-24" />
                </div>

                {guestName && (
                  <div>
                    <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#11284E]/80 px-4 py-1 font-serif-display italic text-sm @sm:text-base text-[#F8E5B4]">
                      Honored Guest: {guestName}
                    </span>
                  </div>
                )}

                <p className="text-[10px] @sm:text-[11px] tracking-[0.3em] uppercase text-[#E5C168] font-semibold">
                  The Honor of Your Presence Is Requested At The Marriage Of
                </p>

                <h1
                  className="font-serif-display font-light tracking-wide text-[#F7FAFF] leading-[1.12] break-words"
                  style={{ fontSize: 'clamp(2rem, 5.2cqi, 4rem)' }}
                >
                  <AnimeRevealText
                    text={config.hero.primaryName}
                    className="@lg:justify-start"
                  />
                  {config.hero.secondaryName && (
                    <>
                      <span className="block @sm:inline font-script text-[#E5C168] mx-2.5 text-[0.9em]">
                        {config.hero.connector || '&'}
                      </span>
                      <AnimeRevealText
                        text={config.hero.secondaryName}
                        delayMs={180}
                        className="@lg:justify-start"
                      />
                    </>
                  )}
                </h1>

                <p className="font-serif-display italic text-base @sm:text-xl text-[#C2D4EC] leading-relaxed max-w-xl mx-auto @lg:mx-0">
                  {config.hero.subtitle}
                </p>

                {/* Ceremonial Station & Timings Grid */}
                <div className="grid grid-cols-1 @sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0A1933]/85 px-3.5 py-3">
                    <div className="text-[9px] tracking-[0.24em] uppercase text-[#E5C168]">
                      Date of Union
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#F4F7FC] leading-snug">
                      {config.hero.displayDate}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0A1933]/85 px-3.5 py-3">
                    <div className="text-[9px] tracking-[0.24em] uppercase text-[#E5C168]">
                      Sabre Arch &amp; Vows
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#F4F7FC] leading-snug">
                      {config.hero.displayTime || '4:00 PM'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0A1933]/85 px-3.5 py-3">
                    <div className="text-[9px] tracking-[0.24em] uppercase text-[#E5C168]">
                      Officers’ Mess / Venue
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#F4F7FC] leading-snug">
                      {config.hero.locationShort}
                    </div>
                  </div>
                </div>

                {/* Tactical Precision Countdown + Actions */}
                <div className="pt-2 space-y-4">
                  {countdown.status === 'upcoming' && (
                    <div className="inline-grid grid-cols-4 gap-2 @sm:gap-3">
                      {[
                        { label: 'DAYS', val: countdown.days },
                        { label: 'HRS', val: countdown.hours },
                        { label: 'MIN', val: countdown.minutes },
                        { label: 'SEC', val: countdown.seconds },
                      ].map((u) => (
                        <div
                          key={u.label}
                          className="min-w-[60px] @sm:min-w-[72px] rounded-xl border border-[#D4AF37]/35 bg-[#050E1E] px-2.5 py-2.5 text-center shadow-inner"
                        >
                          <div className="font-mono text-xl @sm:text-2xl font-semibold text-[#F8E5B4] tabular-nums">
                            {String(u.val).padStart(2, '0')}
                          </div>
                          <div className="mt-0.5 text-[8px] tracking-[0.24em] text-[#8EA8C8]">
                            {u.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center @lg:justify-start gap-3">
                    <a
                      href="#rsvp"
                      className="rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E5C168] to-[#C89B2B] px-6 py-3 text-[11px] font-bold tracking-[0.24em] uppercase text-[#061022] shadow-lg hover:brightness-110 transition"
                    >
                      Confirm Attendance
                    </a>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setCalOpen((s) => !s)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#0C203F]/80 px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-[#F4F7FC] hover:border-[#E5C168] cursor-pointer"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-[#E5C168]" />
                        Save Date
                      </button>
                      {calOpen && (
                        <div className="absolute left-0 mt-2 w-52 rounded-xl border border-[#D4AF37]/35 bg-[#0A1933] p-1.5 shadow-2xl z-30 text-left">
                          <a
                            href={buildGoogleCalendarUrl(config)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setCalOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#F4F7FC] hover:bg-[#132C55]"
                          >
                            <CalendarPlus className="h-3.5 w-3.5 text-[#E5C168]" /> Google Calendar
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              downloadIcsFile(config);
                              setCalOpen(false);
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#F4F7FC] hover:bg-[#132C55] cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-[#E5C168]" /> Apple / Outlook (.ics)
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Arch-Cut Portrait Framed Under Crossed Ceremonial Sabres */}
              <div className="@lg:col-span-5 flex justify-center pt-6 @lg:pt-0">
                <div className="relative w-full max-w-[320px] @sm:max-w-[360px]">
                  <CeremonialSabreArchSvg />
                  <div className="relative aspect-[3/4] rounded-t-full rounded-b-2xl border-2 border-[#D4AF37]/65 bg-[#08162E] p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.75)]">
                    <div className="h-full w-full rounded-t-full rounded-b-xl overflow-hidden border border-[#D4AF37]/30">
                      <img
                        src={heroPhoto}
                        alt={config.meta.pageTitle}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="mt-3 text-center text-[10px] tracking-[0.28em] uppercase text-[#9AB2D1]">
                    “{config.hero.quote || 'Through clear skies and solemn oath, two wings fly as one.'}”
                  </div>
                </div>
              </div>
            </div>
          </ParallaxTiltCard>
        </div>
      </section>

      {/* ==================== 2. ASYMMETRIC NAVY & GOLD BENTO COMMAND BRIEFING ==================== */}
      <section id="story" className="px-4 @sm:px-8 @lg:px-14 py-16 @lg:py-24">
        <div ref={bentoRef} className="mx-auto max-w-6xl grid grid-cols-1 @lg:grid-cols-12 gap-6">
          {/* Bento Tile 1: Interactive Flight-Log Love Story Dossier */}
          {config.story.enabled && chapters.length > 0 && (
            <div
              data-bento-tile
              className="@lg:col-span-7 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1A35]/90 p-6 @sm:p-8 flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D4AF37]/20">
                  <div>
                    <span className="text-[10px] tracking-[0.28em] uppercase text-[#E5C168]">
                      {config.story.eyebrow}
                    </span>
                    <h2 className="mt-1 font-serif-display text-2xl @sm:text-3xl text-[#F4F7FC]">
                      {config.story.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {chapters.map((ch, idx) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActiveChapterIdx(idx)}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-mono tracking-wider transition cursor-pointer ${
                          idx === activeChapterIdx
                            ? 'bg-[#E5C168] text-[#061022] font-bold'
                            : 'border border-[#D4AF37]/30 text-[#9AB2D1] hover:text-white'
                        }`}
                      >
                        LOG 0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {activeChapter && (
                  <div
                    key={activeChapter.id}
                    className="mt-6 grid grid-cols-1 @sm:grid-cols-12 gap-5 items-center"
                  >
                    <div className="@sm:col-span-5 aspect-[4/5] rounded-xl overflow-hidden border border-[#D4AF37]/35 bg-[#061022]">
                      <img
                        src={
                          activeChapter.image.includes('kandyan-')
                            ? './images/wedding-story.jpg'
                            : activeChapter.image
                        }
                        alt={activeChapter.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="@sm:col-span-7 space-y-2.5">
                      <span className="inline-block rounded-full bg-[#132C55] px-3 py-0.5 text-[10px] tracking-[0.24em] uppercase text-[#E5C168]">
                        {activeChapter.year}
                      </span>
                      <h3 className="font-serif-display text-2xl text-[#F4F7FC]">
                        {activeChapter.title}
                      </h3>
                      <p className="text-xs @sm:text-sm leading-relaxed text-[#B8CBE2]">
                        {activeChapter.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-6 pt-4 border-t border-[#D4AF37]/15 font-serif-display italic text-sm text-[#9AB2D1]">
                {config.story.lead}
              </p>
            </div>
          )}

          {/* Bento Tile 2: Orders of the Day (Ceremonial Schedule) */}
          {config.schedule.enabled && config.schedule.items.length > 0 && (
            <div
              id="schedule"
              data-bento-tile
              className="@lg:col-span-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1A35]/90 p-6 @sm:p-8 shadow-xl"
            >
              <span className="text-[10px] tracking-[0.28em] uppercase text-[#E5C168]">
                {config.schedule.eyebrow}
              </span>
              <h2 className="mt-1 font-serif-display text-2xl @sm:text-3xl text-[#F4F7FC]">
                {config.schedule.title}
              </h2>

              <div className="mt-6 relative pl-6 border-l border-[#D4AF37]/35 space-y-6">
                {config.schedule.items.map((item) => (
                  <div key={item.id} className="relative">
                    <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-[#E5C168] bg-[#061022]" />
                    <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#E5C168]">
                      {item.time}
                    </div>
                    <h3 className="mt-0.5 font-serif-display text-xl text-[#F4F7FC]">
                      {item.title}
                    </h3>
                    <div className="text-[11px] text-[#9AB2D1] flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 text-[#E5C168] shrink-0" />
                      <span>{item.location}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#B8CBE2] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bento Tile 3: Mess Dress & Uniform Protocol */}
          {config.dressCode.enabled && (
            <div
              id="details"
              data-bento-tile
              className="@lg:col-span-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1A35]/90 p-6 @sm:p-8 flex flex-col justify-between shadow-xl"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.28em] uppercase text-[#E5C168]">
                  <Sparkles className="h-3 w-3" /> {config.dressCode.eyebrow}
                </span>
                <h2 className="mt-1 font-serif-display text-2xl @sm:text-3xl text-[#F4F7FC]">
                  {config.dressCode.title}
                </h2>
                <p className="mt-3 text-xs @sm:text-sm leading-relaxed text-[#B8CBE2]">
                  {config.dressCode.description}
                </p>
              </div>

              {config.dressCode.palette.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {config.dressCode.palette.map((sw) => (
                    <div
                      key={sw.name}
                      className="flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#061022]/80 pr-3 pl-1.5 py-1"
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-white/25"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="text-[10px] tracking-[0.14em] uppercase text-[#D0DFEE]">
                        {sw.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {config.dressCode.note && (
                <p className="mt-4 text-xs italic text-[#9AB2D1]">{config.dressCode.note}</p>
              )}
            </div>
          )}

          {/* Bento Tile 4: Officers' Mess Coordinates & Live Map */}
          {config.venue.enabled && (
            <div
              id="venue"
              data-bento-tile
              className="@lg:col-span-7 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1A35]/90 p-6 @sm:p-8 grid grid-cols-1 @sm:grid-cols-12 gap-6 items-center shadow-xl"
            >
              <div className="@sm:col-span-6 space-y-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.28em] uppercase text-[#E5C168]">
                  <Compass className="h-3.5 w-3.5" /> {config.venue.eyebrow}
                </span>
                <h2 className="font-serif-display text-2xl @sm:text-3xl text-[#F4F7FC]">
                  {config.venue.name}
                </h2>
                <p className="text-xs text-[#B8CBE2]">
                  {config.venue.addressLine1} · {config.venue.addressLine2}
                </p>
                <p className="text-xs text-[#9AB2D1] leading-relaxed">
                  {config.venue.description}
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E5C168] px-4 py-2 text-[10px] font-bold tracking-[0.2em] uppercase text-[#061022]"
                  >
                    <Navigation className="h-3 w-3" /> Google Maps
                  </a>
                  <a
                    href={appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-[#F4F7FC]"
                  >
                    Apple Maps <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="@sm:col-span-6 h-52 rounded-xl overflow-hidden border border-[#D4AF37]/35">
                <iframe
                  title={config.venue.name}
                  src={embedSrc}
                  loading="lazy"
                  className="h-full w-full border-0 contrast-105"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== 3. HORIZONTAL FILMSTRIP GALLERY ==================== */}
      {config.gallery.enabled && config.gallery.photos.length > 0 && (
        <section id="gallery" className="py-14 px-4 @sm:px-8 @lg:px-14 border-t border-[#D4AF37]/15">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[10px] tracking-[0.3em] uppercase text-[#E5C168]">
                  {config.gallery.eyebrow}
                </p>
                <h2 className="mt-1 font-serif-display text-3xl @sm:text-4xl text-[#F4F7FC]">
                  {config.gallery.title}
                </h2>
              </div>
              <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-[#8EA8C8]">
                SCROLL FILMSTRIP →
              </span>
            </div>

            <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
              {config.gallery.photos.map((photo, i) => (
                <figure
                  key={photo.id}
                  className="snap-start shrink-0 w-64 @sm:w-80 rounded-xl overflow-hidden border border-[#D4AF37]/30 bg-[#0A1A35]"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    <img
                      src={
                        photo.src.includes('kandyan-')
                          ? i % 2 === 0
                            ? './images/wedding-reception.jpg'
                            : './images/wedding-venue.jpg'
                          : photo.src
                      }
                      alt={photo.alt}
                      loading="lazy"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  {photo.caption && (
                    <figcaption className="px-4 py-3 text-xs text-[#C2D4EC] font-serif-display italic">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 4. COMMISSIONED RSVP DISPATCH ==================== */}
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}
