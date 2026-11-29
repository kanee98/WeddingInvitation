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

export function MuhurthamStoryExperience({ config, guestName, slug }: ExperienceProps) {
  const artwork = resolveThemeArtwork(config);
  const countdown = useCountdown(config.hero.dateISO);
  const [calOpen, setCalOpen] = useState(false);
  const deckRef = useRef<HTMLDivElement | null>(null);

  const heroScene = artwork.isMuhurtham
    ? THEME_CARD_TEXTURES.muhurthamGopuram
    : THEME_CARD_TEXTURES.lotusMandala;
  const mandapamScene = artwork.isMuhurtham
    ? THEME_CARD_TEXTURES.muhurthamMandapam
    : THEME_CARD_TEXTURES.lotusMandala;

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    // Gentle sacred flame pulse on Kuthu Vilakku lamps via Anime.js
    const lamps = deck.querySelectorAll<HTMLElement>('[data-vilakku-glow]');
    let lampAnim: ReturnType<typeof animate> | null = null;
    if (lamps.length) {
      lampAnim = animate(lamps, {
        scale: [0.92, 1.18, 0.95],
        opacity: [0.42, 0.85, 0.48],
        duration: 2400,
        loop: true,
        ease: 'inOutSine',
      });
    }

    const cards = deck.querySelectorAll<HTMLElement>('[data-story-scene]');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting && !el.dataset.seen) {
            el.dataset.seen = '1';
            const items = el.querySelectorAll<HTMLElement>('[data-scene-item]');
            animate(items.length ? items : el, {
              y: [30, 0],
              opacity: [0, 1],
              delay: stagger(90),
              duration: 900,
              ease: 'outExpo',
            });
          }
        });
      },
      { threshold: 0.14 }
    );
    cards.forEach((c) => obs.observe(c));

    return () => {
      lampAnim?.pause();
      obs.disconnect();
    };
  }, [config.themeId]);

  const encodedQuery = encodeURIComponent(
    config.venue.mapQuery ||
      `${config.venue.name} ${config.venue.addressLine1} ${config.venue.addressLine2}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div
      ref={deckRef}
      className="relative min-h-full py-0 @sm:py-8 px-0 @sm:px-4 bg-[var(--color-bg)] overflow-x-hidden"
    >
      {/* Ambient Warm Temple Glow Surround on Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(235, 205, 145, 0.35) 0%, transparent 70%)',
        }}
      />

      {/* Centered Multi-Scene Sacred Story Scroll Deck */}
      <div className="mx-auto w-full max-w-[650px] space-y-0 @sm:space-y-7">
        {/* ==================== SCENE I: GOPURAM / LOTUS TEMPLE INVOCATION ==================== */}
        <section id="top" data-story-scene className="w-full">
          <ParallaxTiltCard
            maxTilt={2.5}
            className="w-full min-h-[92svh] @sm:rounded-3xl overflow-hidden border-y @sm:border border-[#d1a85c]/55 shadow-[0_32px_90px_-18px_rgba(58,32,12,0.34)] flex flex-col justify-end text-center bg-[#fcf7ed]"
            style={{
              backgroundImage: `url(${heroScene})`,
              backgroundSize: 'cover',
              backgroundPosition: 'top center',
            }}
          >
            {/* Sunlit Morning Mist Scrim Keeping Upper Temple Artwork Crisp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: artwork.isMuhurtham
                  ? 'linear-gradient(to top, rgba(254,249,240,0.97) 34%, rgba(254,249,240,0.88) 52%, rgba(254,249,240,0.12) 72%, transparent 88%)'
                  : 'linear-gradient(to top, rgba(254,251,245,0.96) 36%, rgba(254,251,245,0.85) 68%, rgba(254,251,245,0.28) 94%)',
              }}
            />

            {/* Twin Brass Kuthu Vilakku Standing Lamps with Animated Flame Glow */}
            {artwork.showFlankingLamps && (
              <>
                <div className="pointer-events-none absolute bottom-3 left-1 @sm:left-4 z-20">
                  <span
                    data-vilakku-glow
                    className="absolute top-2 left-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-amber-400/55 blur-md"
                  />
                  <img
                    src={THEME_CARD_TEXTURES.muhurthamVilakku}
                    alt=""
                    aria-hidden="true"
                    className="relative w-12 @sm:w-18 drop-shadow-md select-none"
                  />
                </div>
                <div className="pointer-events-none absolute bottom-3 right-1 @sm:right-4 z-20">
                  <span
                    data-vilakku-glow
                    className="absolute top-2 left-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-amber-400/55 blur-md"
                  />
                  <img
                    src={THEME_CARD_TEXTURES.muhurthamVilakku}
                    alt=""
                    aria-hidden="true"
                    className="relative w-12 @sm:w-18 -scale-x-100 drop-shadow-md select-none"
                  />
                </div>
              </>
            )}

            <div
              className={`relative z-10 px-5 @sm:px-12 pb-12 ${
                artwork.isMuhurtham ? 'pt-64 @sm:pt-80' : 'pt-28 @sm:pt-36'
              }`}
            >
              {guestName && (
                <div className="mb-3">
                  <span className="inline-block rounded-full border border-[#c99b49]/45 bg-[#fffaf0]/90 px-4 py-1 font-serif-display italic text-sm @sm:text-base text-[#3B0F1E]">
                    With Blessings for {guestName}
                  </span>
                </div>
              )}

              <p className="text-[10px] @sm:text-[11px] font-semibold tracking-[0.28em] uppercase text-[#9A6E26]">
                {config.hero.eyebrow}
              </p>

              <h1
                className="mt-3 font-serif-display font-normal text-[#38121E] leading-[1.12] break-words px-2"
                style={{ fontSize: 'clamp(2rem, 7cqi, 3.6rem)' }}
              >
                <AnimeRevealText text={config.hero.primaryName} />
                {config.hero.secondaryName && (
                  <>
                    <span className="block @sm:inline font-script text-[#B58230] mx-2 text-[0.92em]">
                      {config.hero.connector || '&'}
                    </span>
                    <AnimeRevealText text={config.hero.secondaryName} delayMs={160} />
                  </>
                )}
              </h1>

              <AnimeFiligreeDivider className="my-4" />

              {!artwork.isMuhurtham && (
                <div className="mx-auto my-5 w-40 @sm:w-48 aspect-[3/4] rounded-t-full border-2 border-[#c99b49]/55 bg-white p-1.5 shadow-lg">
                  <img
                    src={config.hero.backgroundImage}
                    alt={config.meta.pageTitle}
                    className="h-full w-full rounded-t-full object-cover"
                  />
                </div>
              )}

              <p className="mx-auto max-w-md font-serif-display italic text-base @sm:text-lg text-[#5A343B] leading-relaxed">
                {config.hero.subtitle}
              </p>

              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#d1a85c]/45 bg-[#fffdf8]/95 px-4 @sm:px-6 py-2 text-[10px] @sm:text-xs tracking-[0.18em] uppercase text-[#38121E] font-semibold shadow-xs">
                <span>{config.hero.displayDate}</span>
                <span className="text-[#B58230]">✦</span>
                <span>{config.hero.locationShort}</span>
              </div>

              {countdown.status === 'upcoming' && (
                <div className="mt-6 grid grid-cols-4 max-w-xs mx-auto divide-x divide-[#d1a85c]/35 rounded-2xl border border-[#d1a85c]/40 bg-[#fffdf8]/92 py-2.5 shadow-xs">
                  {[
                    { l: 'Days', v: countdown.days },
                    { l: 'Hrs', v: countdown.hours },
                    { l: 'Min', v: countdown.minutes },
                    { l: 'Sec', v: countdown.seconds },
                  ].map((d) => (
                    <div key={d.l} className="px-1">
                      <div className="font-serif-display text-xl @sm:text-2xl text-[#38121E] tabular-nums">
                        {String(d.v).padStart(2, '0')}
                      </div>
                      <div className="text-[8px] tracking-[0.2em] uppercase text-[#8A6A4A]">
                        {d.l}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 px-6">
                <a
                  href="#rsvp"
                  className="rounded-full bg-[#4A1224] px-6 py-2.5 text-[10px] font-semibold tracking-[0.24em] uppercase text-[#FFF8EB] shadow-md hover:bg-[#661932] transition"
                >
                  Bless &amp; Respond
                </a>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCalOpen((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c99b49]/50 bg-[#fffdf8] px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#38121E] cursor-pointer"
                  >
                    <CalendarPlus className="h-3 w-3 text-[#B58230]" /> Save Date
                  </button>
                  {calOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 rounded-xl border border-[#d1a85c]/40 bg-[#fffdf8] p-1.5 shadow-xl z-30 text-left">
                      <a
                        href={buildGoogleCalendarUrl(config)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setCalOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#38121E] hover:bg-[#f6ebd6]"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-[#B58230]" /> Google Calendar
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          downloadIcsFile(config);
                          setCalOpen(false);
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#38121E] hover:bg-[#f6ebd6] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-[#B58230]" /> Download .ics
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ParallaxTiltCard>
        </section>

        {/* ==================== SCENE II: COUPLE PORTRAIT & SACRED LINEAGE ==================== */}
        {config.story.enabled && config.story.chapters.length > 0 && (
          <section
            id="story"
            data-story-scene
            className="w-full @sm:rounded-3xl overflow-hidden border-b @sm:border border-[#d1a85c]/45 bg-[#fffdf8] px-5 @sm:px-12 py-14 text-center shadow-xl"
          >
            <ScrollDepthParallax speed={-16}>
              <div
                data-scene-item
                className="mx-auto mb-7 w-48 @sm:w-60 aspect-[3/4] rounded-t-full rounded-b-2xl border-2 border-[#c99b49]/60 bg-[#f9efe0] p-2 shadow-lg overflow-hidden"
              >
                <img
                  src={config.hero.backgroundImage}
                  alt={config.meta.pageTitle}
                  loading="lazy"
                  className="h-full w-full rounded-t-full rounded-b-xl object-cover"
                />
              </div>
            </ScrollDepthParallax>

            <p data-scene-item className="text-[10px] tracking-[0.3em] uppercase text-[#9A6E26] font-semibold">
              {config.story.eyebrow}
            </p>
            <h2
              data-scene-item
              className="mt-2 font-serif-display text-3xl @sm:text-4xl text-[#38121E]"
            >
              {config.story.title}
            </h2>
            <AnimeFiligreeDivider className="my-4" />
            <p
              data-scene-item
              className="mx-auto max-w-lg font-serif-display italic text-base @sm:text-lg text-[#5A343B] leading-relaxed"
            >
              {config.story.lead}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 text-left">
              {config.story.chapters.map((ch) => (
                <div
                  key={ch.id}
                  data-scene-item
                  className="flex flex-col @sm:flex-row items-center gap-4 rounded-2xl border border-[#d1a85c]/35 bg-[#fcf7ed] p-4"
                >
                  <img
                    src={ch.image}
                    alt={ch.title}
                    loading="lazy"
                    className="h-24 w-24 shrink-0 rounded-full object-cover border border-[#c99b49]/50"
                  />
                  <div className="text-center @sm:text-left">
                    <span className="text-[10px] tracking-[0.24em] uppercase text-[#9A6E26] font-semibold">
                      {ch.year}
                    </span>
                    <h3 className="font-serif-display text-xl text-[#38121E]">{ch.title}</h3>
                    <p className="mt-1 text-xs text-[#5A343B] leading-relaxed">{ch.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== SCENE III: FLOWER-DECKED MANDAPAM CEREMONY CARD ==================== */}
        {config.schedule.enabled && config.schedule.items.length > 0 && (
          <section
            id="schedule"
            data-story-scene
            className="relative w-full @sm:rounded-3xl overflow-hidden border-b @sm:border border-[#d1a85c]/50 bg-[#fffdf8] shadow-xl"
          >
            {/* Full-bleed Painted Mandapam Canopy Scene */}
            <div className="relative h-64 @sm:h-80 overflow-hidden">
              <img
                src={mandapamScene}
                alt="Ceremonial Mandapam"
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, #fffdf8 4%, rgba(255,253,248,0.45) 38%, transparent 85%)',
                }}
              />
            </div>

            <div className="relative px-5 @sm:px-12 pb-14 -mt-6 text-center">
              <p data-scene-item className="text-[10px] tracking-[0.3em] uppercase text-[#9A6E26] font-semibold">
                {config.schedule.eyebrow}
              </p>
              <h2
                data-scene-item
                className="mt-1.5 font-serif-display text-3xl @sm:text-4xl text-[#38121E]"
              >
                {config.schedule.title}
              </h2>
              <AnimeFiligreeDivider className="my-4" />

              <div className="mt-6 space-y-4">
                {config.schedule.items.map((item) => (
                  <div
                    key={item.id}
                    data-scene-item
                    className="rounded-2xl border border-[#d1a85c]/35 bg-[#fcf7ed]/90 p-5 text-center shadow-2xs"
                  >
                    <span className="inline-block rounded-full bg-[#4A1224] px-3.5 py-0.5 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#FFF8EB]">
                      {item.time}
                    </span>
                    <h3 className="mt-2 font-serif-display text-2xl text-[#38121E]">{item.title}</h3>
                    <p className="mt-0.5 text-[11px] tracking-wider uppercase text-[#9A6E26] inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {item.location}
                    </p>
                    <p className="mt-1.5 text-xs text-[#5A343B] max-w-md mx-auto leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== SCENE IV: SILK ATTIRE & KOVIL DESTINATION CARD ==================== */}
        <section
          id="venue"
          data-story-scene
          className="w-full @sm:rounded-3xl overflow-hidden border-b @sm:border border-[#d1a85c]/45 bg-[#4A1224] text-[#FFF8EB] px-5 @sm:px-12 py-14 text-center shadow-xl space-y-10"
        >
          {config.dressCode.enabled && (
            <div id="details" data-scene-item className="space-y-4">
              <p className="text-[10px] tracking-[0.32em] uppercase text-[#EBCB80]">
                {config.dressCode.eyebrow}
              </p>
              <h2 className="font-serif-display text-3xl @sm:text-4xl text-[#FFF8EB]">
                {config.dressCode.title}
              </h2>
              <p className="mx-auto max-w-md text-xs @sm:text-sm text-[#F2DCE2] leading-relaxed">
                {config.dressCode.description}
              </p>
              {config.dressCode.palette.length > 0 && (
                <div className="pt-2 flex flex-wrap justify-center gap-4">
                  {config.dressCode.palette.map((sw) => (
                    <div key={sw.name} className="flex flex-col items-center gap-1.5">
                      <span
                        className="h-11 w-11 rounded-full border-2 border-[#EBCB80] shadow-md"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="text-[9px] tracking-[0.16em] uppercase text-[#F2DCE2]">
                        {sw.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {config.venue.enabled && (
            <div data-scene-item className="pt-8 border-t border-[#EBCB80]/25 space-y-4">
              <p className="text-[10px] tracking-[0.32em] uppercase text-[#EBCB80]">
                {config.venue.eyebrow}
              </p>
              <h2 className="font-serif-display text-3xl text-[#FFF8EB]">{config.venue.name}</h2>
              <p className="text-xs text-[#F2DCE2]">
                {config.venue.addressLine1} · {config.venue.addressLine2}
              </p>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#EBCB80] px-6 py-2.5 text-[10px] font-bold tracking-[0.22em] uppercase text-[#38121E]"
              >
                <Navigation className="h-3.5 w-3.5" /> Navigate to Venue
              </a>
            </div>
          )}
        </section>

        {/* ==================== SCENE V: SACRED RSVP CARD ==================== */}
        <div className="w-full @sm:rounded-3xl overflow-hidden border border-[#d1a85c]/40 bg-[#fffdf8] shadow-xl">
          <RsvpSection config={config} guestName={guestName} slug={slug} />
        </div>
      </div>
    </div>
  );
}
