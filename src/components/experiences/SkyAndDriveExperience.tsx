import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Plane } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { AnimeAirForceCrest } from '../AnimePrimitives';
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
  variant: 'sky-shangrila' | 'palm-drive' | 'wings-of-honour';
}

export function SkyAndDriveExperience({ config, guestName, slug, variant }: Props) {
  const cd = useCountdown(config.hero.dateISO);
  const recipient = guestName?.trim() || config.envelope.recipientDefault || 'Honored Guest';

  /* ==================== 1. SKY TO SHANGRI-LA ("FLIGHT TO FOREVER · CMB") (#14) ==================== */
  if (variant === 'sky-shangrila') {
    return (
      <div className="min-h-screen bg-[#050C1E] text-[#F2EFE7] overflow-x-hidden">
        <section
          className="relative min-h-[92svh] flex flex-col items-center justify-between py-14 px-5 @sm:px-8 text-center overflow-hidden"
          style={{
            background:
              'linear-gradient(180deg, #050C1E 0%, #0D1E42 52%, #24406E 82%, #D9A85C 100%)',
          }}
        >
          {/* Twinkling Starfield */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-55"
            style={{
              backgroundImage:
                'radial-gradient(1.5px 1.5px at 20% 18%, #fff, transparent), radial-gradient(1px 1px at 74% 12%, #FBE398, transparent), radial-gradient(1.5px 1.5px at 48% 30%, #fff, transparent), radial-gradient(1px 1px at 84% 38%, #fff, transparent)',
            }}
          />

          <div className="relative z-10 max-w-xl mx-auto pt-4">
            <p className="text-[10px] uppercase tracking-[0.42em] text-[#FBE398]">
              FLIGHT TO FOREVER · COLOMBO
            </p>
            <h1 className="mt-5 font-serif-display text-4xl @sm:text-6xl font-normal tracking-wide text-[#F2EFE7]">
              {config.hero.primaryName}
              <span className="block my-1 text-2xl italic text-[#FBE398]">&amp;</span>
              {config.hero.secondaryName}
            </h1>

            {/* Animated Flight Arc CMB ♥ SHANGRI-LA */}
            <div className="mt-7 relative mx-auto max-w-xs py-4">
              <div className="flex items-center justify-between text-xs font-semibold tracking-[0.28em] text-[#A9BEDD]">
                <span>SKY</span>
                <span className="text-[#FBE398]">♥</span>
                <span>CMB</span>
              </div>
              <svg viewBox="0 0 280 56" className="w-full h-14 overflow-visible" fill="none">
                <path
                  d="M 12 46 Q 140 -10 268 46"
                  stroke="#FBE398"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              </svg>
              <motion.div
                animate={{ x: [-95, 95], y: [8, -12, 8] }}
                transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                className="pointer-events-none absolute left-1/2 top-7 -translate-x-1/2 text-[#FBE398]"
              >
                <Plane className="h-5 w-5 rotate-45" />
              </motion.div>
            </div>

            {/* Boarding Pass Date Card */}
            <div className="mt-4 rounded-2xl border border-[#FBE398]/35 bg-[#091530]/80 px-6 py-5 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.26em] text-[#A9BEDD] border-b border-white/10 pb-2.5">
                <span>BOARDING PASS</span>
                <span>PASSENGER: {recipient.toUpperCase()}</span>
              </div>
              <p className="mt-3 font-serif-display text-xl text-[#FBE398]">
                {config.hero.displayDate}
              </p>
              <p className="mt-0.5 text-xs text-[#A9BEDD]">{config.hero.displayTime}</p>
              <p className="mt-2 text-xs font-medium text-white">{config.venue.name}</p>
            </div>
          </div>

          {/* Colombo Lotus Tower & Shangri-La Horizon Silhouette */}
          <svg
            viewBox="0 0 800 130"
            preserveAspectRatio="none"
            className="pointer-events-none relative z-10 w-full h-24 mt-8 text-[#050C1E]"
            fill="currentColor"
          >
            <path d="M0 130 L0 102 L90 102 L90 68 L130 68 L130 102 L220 102 L220 52 L265 52 L265 102 L378 102 L386 48 L374 36 L390 22 L393 4 L396 22 L412 36 L400 48 L408 102 L510 102 L510 44 L565 44 L565 102 L640 102 L640 62 L695 62 L695 102 L800 102 L800 130 Z" />
          </svg>
        </section>

        <section className="py-10 px-5 max-w-xl mx-auto text-center">
          <SaveOurDatePill config={config} dark />
        </section>
        <InteractiveCarouselGallery config={config} dark />
        <DressCodePaletteBlock config={config} dark />
        <VenueMapBlock config={config} dark />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    );
  }

  /* ==================== 2. PALM DRIVE — SCROLL-DRIVEN VINTAGE CAR AVENUE (#29) ==================== */
  if (variant === 'palm-drive') {
    return <PalmDriveInner config={config} guestName={guestName} slug={slug} recipient={recipient} cd={cd} />;
  }

  /* ==================== 3. WINGS OF HONOUR — SLAF FLYPAST & COMMAND TRACK (#57) ==================== */
  return (
    <div className="min-h-screen bg-[#08152B] text-[#F5F8FC] overflow-x-hidden">
      {/* Hero with Animated 3-Jet Formation Flypast */}
      <section className="relative py-16 px-5 @sm:px-8 max-w-2xl mx-auto text-center overflow-hidden">
        {/* Animated 3-Jet Formation Flypast Across Sky */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-6 h-28 overflow-hidden">
          {[
            { top: '18px', delay: 0 },
            { top: '42px', delay: 0.25 },
            { top: '66px', delay: 0.5 },
          ].map((jet, i) => (
            <motion.div
              key={i}
              initial={{ x: '-20%' }}
              animate={{ x: '125%' }}
              transition={{
                duration: 5.8,
                delay: jet.delay,
                repeat: Infinity,
                repeatDelay: 2.2,
                ease: 'easeInOut',
              }}
              style={{ top: jet.top }}
              className="absolute left-0 flex items-center"
            >
              <span className="h-[1.5px] w-28 bg-gradient-to-r from-transparent via-[#D4B87A]/60 to-[#D4B87A]" />
              <Plane className="h-4 w-4 text-[#D4B87A] rotate-45 -ml-1" />
            </motion.div>
          ))}
        </div>

        <div className="mx-auto w-44 @sm:w-52">
          <AnimeAirForceCrest />
        </div>

        <p
          className="mt-2 text-[10px] uppercase tracking-[0.34em] text-[#D4B87A]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          BLUE WINGS · SLAF-2027-1114 · OPERATIVE: {recipient.toUpperCase()}
        </p>

        <p className="mt-5 text-[10px] uppercase tracking-[0.3em] text-[#AFC2DC]">
          WITH THE BLESSINGS OF OUR FAMILIES, WE INVITE YOU TO CELEBRATE THE MARRIAGE OF
        </p>

        <h1 className="mt-4 font-serif-display text-4xl @sm:text-6xl font-light tracking-wide text-white">
          {config.hero.primaryName}
          <span className="block my-1 text-2xl italic text-[#D4B87A]">&amp;</span>
          {config.hero.secondaryName}
        </h1>

        <div className="mt-7 mx-auto max-w-xs overflow-hidden rounded-t-full rounded-b-2xl border-2 border-[#D4B87A]/55 bg-[#0F2744] p-2 shadow-2xl">
          <img
            src={config.hero.backgroundImage}
            alt={config.hero.primaryName}
            className="aspect-[4/5] w-full rounded-t-full rounded-b-xl object-cover"
          />
        </div>

        {/* T-Minus to Take-Off Countdown */}
        <div className="mt-9 rounded-2xl border border-[#D4B87A]/35 bg-[#0F2744] p-6 shadow-xl">
          <p
            className="text-[10px] uppercase tracking-[0.32em] text-[#D4B87A]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            T−MINUS TO TAKE-OFF
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { v: cd.days, l: 'DAYS' },
              { v: cd.hours, l: 'HOURS' },
              { v: cd.minutes, l: 'MIN' },
              { v: cd.seconds, l: 'SEC' },
            ].map((item) => (
              <div key={item.l} className="rounded-xl bg-[#08152B] py-3 px-2 border border-white/10">
                <span className="block font-mono text-2xl @sm:text-3xl font-semibold text-[#D4B87A] tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </span>
                <span className="mt-0.5 block text-[9px] tracking-[0.2em] text-[#AFC2DC]">
                  {item.l}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#AFC2DC]">
            {config.hero.displayDate} · {config.hero.displayTime}
          </p>
        </div>
      </section>

      {/* Classified Mission Track — Chapters of Our Love */}
      {config.story.enabled && config.story.chapters.length > 0 && (
        <section className="py-10 px-5 @sm:px-8 max-w-2xl mx-auto">
          <p
            className="text-center text-[10px] uppercase tracking-[0.34em] text-[#D4B87A]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            CLASSIFIED · MISSION TRACK
          </p>
          <h2 className="mt-2 text-center font-serif-display text-3xl font-light">
            Chapters of Our Love
          </h2>
          <div className="mt-7 space-y-4">
            {config.story.chapters.map((ch) => (
              <div
                key={ch.id}
                className="rounded-2xl border border-[#D4B87A]/25 bg-[#0F2744] p-5 flex flex-col @sm:flex-row gap-4 items-center"
              >
                {ch.image && (
                  <img
                    src={ch.image}
                    alt={ch.title}
                    className="h-28 w-full @sm:w-28 shrink-0 rounded-xl object-cover border border-[#D4B87A]/30"
                  />
                )}
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4B87A]">
                    {ch.year}
                  </span>
                  <h3 className="mt-1 font-serif-display text-xl">{ch.title}</h3>
                  <p className="mt-1 text-xs @sm:text-sm text-[#AFC2DC] leading-relaxed">
                    {ch.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Order of Ceremony */}
      {config.schedule.enabled && (
        <section className="py-10 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          <h2 className="font-serif-display text-3xl font-light">Order of Ceremony</h2>
          <div className="mt-6 space-y-3.5">
            {config.schedule.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#D4B87A]/25 bg-[#0F2744] p-5 text-left"
              >
                <span className="font-mono text-xs font-semibold text-[#D4B87A]">{item.time}</span>
                <h3 className="mt-1 font-serif-display text-xl">{item.title}</h3>
                <p className="text-xs text-[#D4B87A]/85">{item.location}</p>
                <p className="mt-1.5 text-xs text-[#AFC2DC]">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <SaveOurDatePill config={config} dark />
          </div>
        </section>
      )}

      <InteractiveCarouselGallery config={config} dark />
      <VenueMapBlock config={config} dark />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}

/* ==================== PALM DRIVE SUB-COMPONENT WITH SCROLL CAR TRACK ==================== */
function PalmDriveInner({
  config,
  guestName,
  slug,
  recipient,
  cd,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
  recipient: string;
  cd: ReturnType<typeof useCountdown>;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [carProgress, setCarProgress] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const scroller = el.closest('.overflow-y-auto') as HTMLElement | null;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight || 800;
      const total = Math.max(rect.height - viewH * 0.5, 1);
      const scrolled = Math.min(Math.max(-rect.top + viewH * 0.25, 0), total);
      setCarProgress(scrolled / total);
    };
    update();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener('scroll', update, { passive: true });
    return () => target.removeEventListener('scroll', update);
  }, []);

  return (
    <div ref={trackRef} className="relative min-h-screen bg-[#4F6A2E] text-[#FBF7EE] overflow-x-hidden">
      {/* Stone Palm Avenue Central Road Matching 29-palm-drive-01-cover.png! */}
      <div className="relative mx-auto max-w-[460px] min-h-screen bg-[#A99F8E] border-x-8 border-[#DDD5C5] shadow-2xl px-5 @sm:px-7 py-14 text-center">
        {/* Swaying Palm Fronds Overlapping Both Sides of the Avenue */}
        {[80, 260, 480, 720, 980, 1260].map((topPx, i) => (
          <div key={topPx} aria-hidden="true" className="pointer-events-none">
            <svg
              viewBox="0 0 120 90"
              style={{ top: `${topPx}px` }}
              className="absolute -left-8 w-24 h-20 text-[#3B541E] drop-shadow-md"
              fill="currentColor"
            >
              <path d="M0 45 Q45 15 110 25 Q60 45 105 68 Q45 60 0 45 Z" />
            </svg>
            <svg
              viewBox="0 0 120 90"
              style={{ top: `${topPx + (i % 2 === 0 ? 70 : 40)}px` }}
              className="absolute -right-8 w-24 h-20 text-[#3B541E] drop-shadow-md rotate-180"
              fill="currentColor"
            >
              <path d="M0 45 Q45 15 110 25 Q60 45 105 68 Q45 60 0 45 Z" />
            </svg>
          </div>
        ))}

        {/* Hero Copy */}
        <div className="relative z-10">
          <p className="text-5xl text-white drop-shadow-sm" style={{ fontFamily: "'Allura', cursive" }}>
            Save the date
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-white/90">
            TOGETHER WITH OUR FAMILIES
          </p>
          <h1 className="mt-4 font-serif-display text-3xl @sm:text-4xl uppercase tracking-[0.14em] text-white">
            {config.hero.primaryName}
            <span className="block my-1 text-xl italic text-[#E8C878] normal-case">&amp;</span>
            {config.hero.secondaryName}
          </h1>
          <p className="mt-2 italic font-serif-display text-base text-white/90">
            we invite you to celebrate our wedding
          </p>

          {/* Dark Olive-Taupe Rounded Date Plaque Matching 29-palm-drive-01-cover.png */}
          <div className="mt-7 rounded-3xl border border-[#C6B89B]/50 bg-[#544E43]/92 px-6 py-6 shadow-lg">
            <p className="font-serif-display text-xl @sm:text-2xl text-white">
              {config.hero.displayDate}
            </p>
            <p className="mt-1 italic font-serif-display text-base text-white/85">
              {config.venue.name}
            </p>
          </div>

          <div className="mt-4 inline-block rounded-full border border-[#C6B89B]/45 bg-[#544E43]/90 px-6 py-2.5">
            <span className="block text-[9px] uppercase tracking-[0.26em] text-white/75">
              ESPECIALLY FOR
            </span>
            <span className="font-serif-display text-sm text-white">{recipient}</span>
          </div>

          {/* Top-Down Vintage White Convertible Car Driven by Scroll! */}
          <div className="relative my-8 h-48 flex flex-col items-center justify-between">
            <span className="h-full w-0.5 border-l-2 border-dashed border-white/45" />
            <div
              style={{ transform: `translateY(${Math.round(carProgress * 88)}px)` }}
              className="absolute top-2 transition-transform duration-150"
            >
              <svg viewBox="0 0 80 150" className="w-16 h-28 drop-shadow-xl">
                <rect x="14" y="8" width="52" height="132" rx="22" fill="#FBF7EE" stroke="#5C5344" strokeWidth="2.5" />
                <rect x="20" y="38" width="40" height="24" rx="6" fill="#9BB5C9" opacity="0.8" />
                <rect x="21" y="64" width="38" height="38" rx="8" fill="#7A4E32" />
                <circle cx="31" cy="78" r="7" fill="#2B211B" />
                <circle cx="49" cy="78" r="7" fill="#F4EDE2" />
                <circle cx="20" cy="14" r="4" fill="#FBE398" />
                <circle cx="60" cy="14" r="4" fill="#FBE398" />
              </svg>
            </div>
          </div>

          <div className="inline-flex flex-col items-center rounded-full border border-[#C6B89B]/45 bg-[#544E43]/90 px-7 py-2.5 text-[10px] font-semibold uppercase tracking-[0.28em]">
            SCROLL TO DRIVE
            <ChevronDown className="h-3.5 w-3.5 mt-0.5 text-[#E8C878] animate-bounce" />
          </div>

          {/* Countdown */}
          <div className="mt-12 rounded-3xl bg-[#544E43]/92 p-6 border border-[#C6B89B]/40">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#E8C878]">COUNTING DOWN</p>
            <p className="mt-1 font-serif-display text-xl">Until we hit the road together</p>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                { v: cd.days, l: 'DAYS' },
                { v: cd.hours, l: 'HOURS' },
                { v: cd.minutes, l: 'MIN' },
                { v: cd.seconds, l: 'SEC' },
              ].map((item) => (
                <div key={item.l} className="rounded-xl bg-black/25 py-3">
                  <span className="block font-serif-display text-2xl tabular-nums">
                    {String(item.v).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] tracking-[0.18em] text-white/75">{item.l}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order of the Day */}
          {config.schedule.enabled && (
            <div className="mt-8 rounded-3xl bg-[#FBF7EE] text-[#2E3B1F] p-6 shadow-lg">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#4F6A2E] font-semibold">
                THE DAY
              </p>
              <h2 className="mt-1 font-serif-display text-2xl">Order of the day</h2>
              <div className="mt-5 space-y-4">
                {config.schedule.items.map((item) => (
                  <div key={item.id} className="border-b border-[#2E3B1F]/10 pb-3 last:border-b-0">
                    <p className="font-serif-display text-lg font-semibold">{item.title}</p>
                    <p className="text-xs font-semibold text-[#4F6A2E]">
                      {item.time} · {item.location}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <SaveOurDatePill config={config} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#FBF7EE] text-[#2E3B1F]">
        <VenueMapBlock config={config} />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    </div>
  );
}
