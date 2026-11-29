import { getThemePalette, normalizeThemeId } from '../../config/presets';
import { resolveThemeArtwork, THEME_CARD_TEXTURES } from '../../config/themeArtworks';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { AnimeFiligreeDivider, ParallaxTiltCard } from '../AnimePrimitives';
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
  variant: 'foiled-seal-atelier' | 'ceylon-monarch';
}

export function FoiledSealAndCeylonExperience({ config, guestName, slug, variant }: Props) {
  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const artwork = resolveThemeArtwork(config);
  const cd = useCountdown(config.hero.dateISO);
  const recipient = guestName?.trim() || config.envelope.recipientDefault || 'Honored Guest';

  const isNikah = palette.styleCategory === 'islamic';
  const isHinduZari = palette.styleCategory === 'hindu-tamil';
  const isPearlLace = themeId === 'pearl-lace';
  const isCeylonBorder = themeId === 'ceylon-traditional' || themeId === 'ceylon-rustic';
  const isDark = palette.mode === 'dark';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      {/* ==================== HERO STATIONERY SHEET ==================== */}
      <section className="relative py-12 @sm:py-18 px-4 @sm:px-8 max-w-2xl mx-auto">
        <ParallaxTiltCard maxTilt={4}>
          <div
            className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
            style={
              isPearlLace
                ? {
                    backgroundImage: `url(${THEME_CARD_TEXTURES.beeraluLaceFrame})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : artwork.heroTextureUrl && isDark
                  ? {
                      backgroundImage: `url(${artwork.heroTextureUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : undefined
            }
          >
            {/* Optional Zari / Ceylon Double-Gold Inner Frame */}
            <div
              className={`relative text-center ${
                isPearlLace
                  ? 'm-[11%] @sm:m-[14%] rounded-2xl bg-[#FAF8F2] p-6 @sm:p-9 shadow-inner border border-[#D8CBB5]'
                  : isCeylonBorder || isHinduZari || isNikah
                    ? 'm-3 @sm:m-5 rounded-2xl border-2 border-[var(--color-accent)]/45 p-6 @sm:p-10'
                    : 'p-7 @sm:p-12'
              }`}
            >
              {/* Sacred Cultural Calligraphy or Botanical Crest */}
              {isNikah && (
                <p
                  className="mb-3 text-2xl @sm:text-3xl text-[var(--color-accent)]"
                  style={{ fontFamily: "'Amiri', serif" }}
                >
                  بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}
              {isHinduZari && (
                <p
                  className="mb-3 text-base @sm:text-lg font-semibold text-[var(--color-accent)]"
                  style={{ fontFamily: "'Noto Serif Tamil', serif" }}
                >
                  பிள்ளையார் துணை
                </p>
              )}
              {palette.sacredHeader === 'sinhala' && (
                <p
                  className="mb-2 text-sm font-semibold text-[var(--color-accent)]"
                  style={{ fontFamily: "'Noto Serif Sinhala', serif" }}
                >
                  ආයුබෝවන් · සුබ මංගල්‍යයක්
                </p>
              )}

              <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-muted)]">
                {config.hero.eyebrow}
              </p>

              {/* Couple Names in Exact Template Display Face */}
              <div
                className="mt-4 leading-[1.12]"
                style={{
                  fontFamily: palette.fonts.serif,
                  fontSize: 'clamp(1.85rem, 8.2cqi, 3.2rem)',
                }}
              >
                <span className="block break-words">{config.hero.primaryName}</span>
                {config.hero.secondaryName && (
                  <>
                    <span
                      className="block my-1 text-2xl @sm:text-3xl font-normal text-[var(--color-accent)]"
                      style={{ fontFamily: palette.fonts.script }}
                    >
                      {config.hero.connector || '&'}
                    </span>
                    <span className="block break-words">{config.hero.secondaryName}</span>
                  </>
                )}
              </div>

              <p className="mt-4 max-w-md mx-auto text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)]">
                {config.hero.subtitle}
              </p>

              {/* Sculpted Portrait Frame (Pointed Arch for Nikah, Scalloped/Pill for Seal, Classic for Ceylon) */}
              <div className="mt-7 mx-auto max-w-xs">
                <div
                  className={`overflow-hidden border-2 border-[var(--color-accent)]/45 p-2 bg-[var(--color-bg)] shadow-md ${
                    isNikah
                      ? 'rounded-t-[170px] rounded-b-xl'
                      : variant === 'ceylon-monarch'
                        ? 'rounded-2xl'
                        : 'rounded-t-full rounded-b-2xl'
                  }`}
                >
                  <div
                    className={`overflow-hidden aspect-[4/5] ${
                      isNikah
                        ? 'rounded-t-[160px] rounded-b-lg'
                        : variant === 'ceylon-monarch'
                          ? 'rounded-xl'
                          : 'rounded-t-full rounded-b-xl'
                    }`}
                  >
                    <img
                      src={config.hero.backgroundImage}
                      alt={config.hero.primaryName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Wax Seal Medallion Divider */}
              <div className="mt-7 flex items-center justify-center gap-3">
                <span className="h-px flex-1 max-w-20 bg-[var(--color-accent)]/35" />
                <img
                  src={artwork.waxSealUrl}
                  alt=""
                  className="h-11 w-11 object-contain drop-shadow-sm"
                />
                <span className="h-px flex-1 max-w-20 bg-[var(--color-accent)]/35" />
              </div>

              <p className="mt-4 font-serif-display text-lg @sm:text-xl font-semibold">
                {config.hero.displayDate}
              </p>
              <p className="text-xs text-[var(--color-muted)]">{config.hero.displayTime}</p>
              <p className="mt-1 text-xs font-medium text-[var(--color-accent)]">
                {config.hero.locationShort}
              </p>

              <p
                className="mt-5 text-xl text-[var(--color-accent)]"
                style={{ fontFamily: palette.fonts.script }}
              >
                Dear {recipient}
              </p>
            </div>
          </div>
        </ParallaxTiltCard>

        {/* Floral Wreath Countdown Card */}
        <div className="mt-8 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 @sm:p-8 text-center shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
            COUNTING EVERY MOMENT
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2 max-w-md mx-auto">
            {[
              { v: cd.days, l: 'DAYS' },
              { v: cd.hours, l: 'HOURS' },
              { v: cd.minutes, l: 'MINUTES' },
              { v: cd.seconds, l: 'SECONDS' },
            ].map((item) => (
              <div
                key={item.l}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] py-3.5 px-2"
              >
                <span className="block font-serif-display text-2xl @sm:text-3xl font-semibold tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </span>
                <span className="mt-1 block text-[9px] uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  {item.l}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <SaveOurDatePill config={config} dark={isDark} />
          </div>
        </div>
      </section>

      <AnimeFiligreeDivider className="mx-auto max-w-xs text-[var(--color-accent)]" />

      {/* ==================== STORY CHAPTERS ==================== */}
      {config.story.enabled && config.story.chapters.length > 0 && (
        <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
            {config.story.eyebrow}
          </p>
          <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl">{config.story.title}</h2>
          <div className="mt-7 space-y-5">
            {config.story.chapters.map((ch) => (
              <div
                key={ch.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 @sm:p-6 text-left shadow-xs flex flex-col @sm:flex-row gap-4 items-center"
              >
                {ch.image && (
                  <img
                    src={ch.image}
                    alt={ch.imageAlt || ch.title}
                    className="h-32 w-full @sm:w-32 shrink-0 rounded-xl object-cover border border-[var(--color-border)]"
                  />
                )}
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                    {ch.year}
                  </span>
                  <h3 className="mt-1 font-serif-display text-xl">{ch.title}</h3>
                  <p className="mt-1.5 text-xs @sm:text-sm text-[var(--color-muted)] leading-relaxed">
                    {ch.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================== SCHEDULE / PROGRAMME ==================== */}
      {config.schedule.enabled && (
        <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-accent)]">
            {config.schedule.eyebrow}
          </p>
          <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl">{config.schedule.title}</h2>
          <div className="mt-7 grid grid-cols-1 @sm:grid-cols-2 gap-4">
            {config.schedule.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left shadow-xs"
              >
                <span className="inline-block rounded-full bg-[var(--color-accent-soft)] px-3 py-0.5 text-[10px] font-semibold tracking-[0.18em] text-[var(--color-accent)]">
                  {item.time}
                </span>
                <h3 className="mt-2.5 font-serif-display text-lg font-semibold">{item.title}</h3>
                <p className="text-xs font-medium text-[var(--color-accent)] mt-0.5">
                  {item.location}
                </p>
                <p className="mt-2 text-xs text-[var(--color-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <DressCodePaletteBlock config={config} dark={isDark} />
      <InteractiveCarouselGallery config={config} dark={isDark} />
      <VenueMapBlock config={config} dark={isDark} />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}
