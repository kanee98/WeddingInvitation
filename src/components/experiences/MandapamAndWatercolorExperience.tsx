import { useState } from 'react';
import { Bell } from 'lucide-react';
import { getThemePalette, normalizeThemeId } from '../../config/presets';
import { THEME_CARD_TEXTURES } from '../../config/themeArtworks';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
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
  variant: 'mandapam-kovil' | 'watercolor-editorial';
}

function toRomanDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'XX · II · MMXXVII';
  const romans = [
    '',
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
    'XIII',
    'XIV',
    'XV',
    'XVI',
    'XVII',
    'XVIII',
    'XIX',
    'XX',
    'XXI',
    'XXII',
    'XXIII',
    'XXIV',
    'XXV',
    'XXVI',
    'XXVII',
    'XXVIII',
    'XXIX',
    'XXX',
    'XXXI',
  ];
  return `${romans[d.getDate()] || d.getDate()} · ${romans[d.getMonth() + 1]} · MMXXVII`;
}

function playTempleBellChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 1.4);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  } catch {
    // ignore audio restrictions
  }
}

export function MandapamAndWatercolorExperience({ config, guestName, slug, variant }: Props) {
  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const cd = useCountdown(config.hero.dateISO);
  const [flippedCard, setFlippedCard] = useState<string | null>(null);
  const [bellRung, setBellRung] = useState(false);

  /* ==================== 1. MANDAPAM PILLARS & SINDOOR BLISS ARCH (#48 mandapam & #25 sindoor-bliss) ==================== */
  if (variant === 'mandapam-kovil') {
    const isSindoor = themeId === 'sindoor-bliss';

    return (
      <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
        {/* Marigold Toran Garland Strip at Top */}
        <div className="w-full overflow-hidden py-2 flex justify-center gap-2 bg-gradient-to-b from-amber-500/20 to-transparent">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="inline-block h-4 w-4 rounded-full shadow-xs"
              style={{ backgroundColor: i % 2 === 0 ? '#F59E0B' : '#EA580C' }}
            />
          ))}
        </div>

        {/* Temple Mandapam / Pink Sandstone Arch Hero */}
        <section className="relative py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          <div
            className={`relative overflow-hidden rounded-3xl border-2 p-6 @sm:p-10 shadow-xl ${
              isSindoor
                ? 'border-[#C4531A]/45 bg-gradient-to-b from-[#FFE6D8] via-[#FFF7EC] to-[#FFFDF9]'
                : 'border-[#9E6324]/45 bg-[#FBF3E2]'
            }`}
          >
            {/* Carved Temple Side Pillar Borders */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 @sm:w-4 bg-gradient-to-r from-[#5C3112] to-[#8C5226] opacity-75" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-3 @sm:w-4 bg-gradient-to-l from-[#5C3112] to-[#8C5226] opacity-75" />

            <p className="text-[10px] uppercase tracking-[0.36em] text-[var(--color-accent)] font-semibold">
              VIVAHA MAHOTSAVAM · பிள்ளையார் துணை
            </p>

            <h1
              className="mt-4 text-3xl @sm:text-5xl font-semibold text-[var(--color-ink)]"
              style={{ fontFamily: palette.fonts.serif }}
            >
              {config.hero.primaryName}
              <span className="block my-1 text-base italic font-normal text-[var(--color-accent)]">
                with
              </span>
              {config.hero.secondaryName}
            </h1>

            {/* Twin Brass Kuththu Vilakku Lamps Flanking Full-Size Couple Arch */}
            <div className="mt-7 flex items-end justify-center gap-4 @md:gap-6">
              <img
                src={THEME_CARD_TEXTURES.muhurthamVilakku}
                alt=""
                className="h-28 w-auto shrink-0 object-contain hidden @md:block"
              />
              <div className="w-52 @md:w-64 shrink-0 mx-auto overflow-hidden rounded-t-[140px] rounded-b-xl border-2 border-[var(--color-accent)]/55 bg-white p-2 shadow-lg">
                <div className="overflow-hidden rounded-t-[130px] rounded-b-lg aspect-[4/5]">
                  <img
                    src={config.hero.backgroundImage}
                    alt={config.hero.primaryName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <img
                src={THEME_CARD_TEXTURES.muhurthamVilakku}
                alt=""
                className="h-28 w-auto shrink-0 object-contain hidden @md:block"
              />
            </div>

            <p className="mt-6 text-xs uppercase tracking-[0.26em] text-[var(--color-accent)] font-semibold">
              {config.hero.displayTime}
            </p>
            <p className="mt-1 font-serif-display text-xl font-semibold">
              {config.hero.displayDate}
            </p>
            <p className="mt-3 text-xs @sm:text-sm text-[var(--color-muted)] max-w-md mx-auto leading-relaxed">
              {config.hero.subtitle}
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-ink)]">
              {config.venue.name}
            </p>
          </div>
        </section>

        {/* Exact 4 Brass Diya-Wick Countdown Blocks Matching 48-mandapam-03-mid.png! */}
        <section className="py-10 px-5 @sm:px-8 max-w-xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-muted)]">
            COUNTING DOWN TO THE MUHURTAM
          </p>
          <h2
            className="mt-1.5 text-2xl @sm:text-3xl text-[var(--color-accent)]"
            style={{ fontFamily: palette.fonts.serif }}
          >
            Until the Saptapadi
          </h2>

          <div className="mt-7 grid grid-cols-4 gap-2.5 @sm:gap-4">
            {[
              { v: cd.days, l: 'DAYS' },
              { v: cd.hours, l: 'HOURS' },
              { v: cd.minutes, l: 'MIN' },
              { v: cd.seconds, l: 'SEC' },
            ].map((item) => (
              <div key={item.l} className="flex flex-col items-center">
                {/* Burning Diya Wick & Flame */}
                <span className="h-3 w-2 rounded-full bg-gradient-to-t from-amber-500 to-yellow-200 blur-[0.5px] animate-pulse" />
                <span className="h-1.5 w-0.5 bg-stone-800" />
                <div
                  className="w-full rounded-2xl border border-[#8C5B1F] py-4 px-2 shadow-md"
                  style={{
                    background:
                      'linear-gradient(180deg, #F6DC92 0%, #D49E3F 55%, #8F5D18 100%)',
                  }}
                >
                  <span className="block font-serif-display text-2xl @sm:text-3xl font-semibold text-[#3A1E08] tabular-nums">
                    {String(item.v).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-[#4A2A12]">
                    {item.l}
                  </span>
                </div>
                <span className="mt-1 h-1.5 w-[92%] rounded-full bg-[#8F5D18]" />
              </div>
            ))}
          </div>
        </section>

        {/* 4 Interactive Tap-to-Flip Ritual Cards (EVENT 1/4 .. 4/4) */}
        {config.schedule.enabled && (
          <section className="py-10 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
              SACRED CEREMONIES
            </p>
            <h2
              className="mt-1.5 text-2xl @sm:text-3xl"
              style={{ fontFamily: palette.fonts.serif }}
            >
              {config.schedule.title}
            </h2>
            <div className="mt-6 grid grid-cols-1 @sm:grid-cols-2 gap-4">
              {config.schedule.items.map((item, idx) => {
                const isFlipped = flippedCard === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFlippedCard(isFlipped ? null : item.id)}
                    className="rounded-3xl border border-[#C99B53]/55 bg-[var(--color-surface)] p-6 text-left shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                      <span>
                        EVENT {idx + 1} / {config.schedule.items.length}
                      </span>
                      <span>{isFlipped ? 'HIDE DETAILS' : 'TAP FOR DETAILS'}</span>
                    </div>
                    <h3 className="mt-3 font-serif-display text-xl font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-[var(--color-accent)]">
                      {item.time}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">{item.location}</p>
                    {isFlipped && (
                      <p className="mt-3 pt-3 border-t border-[var(--color-border)] text-xs leading-relaxed text-[var(--color-ink)]">
                        {item.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-6">
              <SaveOurDatePill config={config} />
            </div>
          </section>
        )}

        {/* Temple Bell Blessing Button */}
        <div className="py-4 text-center">
          <button
            type="button"
            onClick={() => {
              playTempleBellChime();
              setBellRung(true);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#B8822E] bg-gradient-to-r from-[#D49E3F] to-[#B87B1E] px-7 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white shadow-lg hover:opacity-95 active:scale-95 cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {bellRung ? 'Temple Bell Blessed ✦' : 'Ring the Temple Bell'}
          </button>
        </div>

        <DressCodePaletteBlock config={config} />
        <InteractiveCarouselGallery config={config} />
        <VenueMapBlock config={config} />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    );
  }

  /* ==================== 2. WATERCOLOR, MIHRAB ARCH, HYDRANGEA DOILY & ETERNAL NOIR ==================== */
  const isEternalNoir = themeId === 'eternal-noir';
  const isSerenityNikah = themeId === 'serenity-nikah';
  const isHydrangeaLace = themeId === 'hydrangea-lace';

  if (isEternalNoir) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#F4EEE5]">
        {/* Full-Bleed Dramatic Noir Portrait Fade Matching 54-eternal-noir-01-cover.png */}
        <section className="relative min-h-[92svh] flex flex-col justify-end items-center text-center px-6 pb-16 overflow-hidden">
          <img
            src={config.hero.backgroundImage}
            alt={config.hero.primaryName}
            className="absolute inset-0 h-full w-full object-cover grayscale contrast-125 opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/65 to-black/30" />

          <div className="relative z-10 max-w-xl mx-auto">
            <p className="text-[10px] uppercase tracking-[0.38em] text-[#D8D0C5]">
              DEAR FAMILY AND FRIENDS
            </p>
            <h1 className="mt-5 font-serif-display text-3xl @sm:text-5xl tracking-[0.12em] uppercase">
              {config.hero.primaryName}
              <span className="block my-1.5 font-script text-3xl text-[#B83B3B] normal-case">
                &amp;
              </span>
              {config.hero.secondaryName}
            </h1>
            <p className="mt-5 text-[10px] uppercase tracking-[0.34em] text-[#A8A29A]">
              YOU ARE INVITED TO CELEBRATE OUR BIG DAY...
            </p>
            <p className="mt-5 text-xs @sm:text-sm tracking-[0.32em] font-medium">
              {toRomanDate(config.hero.dateISO)}{' '}
              <span className="text-[#B83B3B] mx-1">|</span> {config.hero.displayTime}
            </p>
            <p className="mt-3 italic font-serif-display text-sm text-[#A8A29A]">
              {config.venue.name} · {config.venue.addressLine2}
            </p>
            <div className="mt-7">
              <SaveOurDatePill config={config} dark />
            </div>
          </div>
        </section>

        <DressCodePaletteBlock config={config} dark />
        <InteractiveCarouselGallery config={config} dark />
        <VenueMapBlock config={config} dark />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      <section className="relative py-14 px-5 @sm:px-8 max-w-xl mx-auto text-center">
        {/* Soft Watercolor Wash Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-16 h-64 w-64 rounded-full blur-3xl opacity-35"
          style={{ backgroundColor: palette.vars['--color-accent'] }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -right-16 h-64 w-64 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: palette.vars['--color-envelope'] }}
        />

        <div
          className={`relative z-10 border border-[var(--color-border)] bg-[var(--color-surface)]/92 p-7 @sm:p-11 shadow-xl backdrop-blur-xs ${
            isSerenityNikah
              ? 'rounded-t-[220px] rounded-b-3xl border-2 border-[#2E5688]/30'
              : isHydrangeaLace
                ? 'rounded-[42px] border-2 border-dashed border-[#5A7A94]/45'
                : 'rounded-3xl'
          }`}
        >
          {isSerenityNikah && (
            <p
              className="mb-3 text-2xl text-[#0F2744]"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
          )}
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-muted)]">
            {config.hero.eyebrow}
          </p>
          <h1
            className="mt-4 text-4xl @sm:text-6xl leading-tight text-[var(--color-accent)]"
            style={{ fontFamily: palette.fonts.script }}
          >
            {config.hero.primaryName} &amp; {config.hero.secondaryName}
          </h1>
          <p className="mt-4 text-xs @sm:text-sm text-[var(--color-muted)] leading-relaxed">
            {config.hero.subtitle}
          </p>

          <div className="mt-7 mx-auto max-w-xs overflow-hidden rounded-t-full rounded-b-2xl border border-[var(--color-border)] p-2 bg-white shadow-sm">
            <img
              src={config.hero.backgroundImage}
              alt={config.hero.primaryName}
              className="aspect-[4/5] w-full rounded-t-full rounded-b-xl object-cover"
            />
          </div>

          <p className="mt-6 font-serif-display text-xl font-semibold">{config.hero.displayDate}</p>
          <p className="text-xs text-[var(--color-muted)]">{config.hero.displayTime}</p>
          <div className="mt-6">
            <SaveOurDatePill config={config} />
          </div>
        </div>
      </section>

      <DressCodePaletteBlock config={config} />
      <InteractiveCarouselGallery config={config} />
      <VenueMapBlock config={config} />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}
