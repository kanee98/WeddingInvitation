import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { getThemePalette, normalizeThemeId } from '../../config/presets';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { AnimeFiligreeDivider, AnimeRevealText } from '../AnimePrimitives';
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
}

export function StorybookHearthExperience({ config, guestName, slug }: Props) {
  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const cd = useCountdown(config.hero.dateISO);
  const recipient = guestName?.trim() || config.envelope.recipientDefault || 'Honored Guest';

  const [bookOpen, setBookOpen] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const chapters = config.story.chapters;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-x-hidden">
      {/* ==================== SCENE 1: SACRED HEADER, COUPLE LINEAGE & HERO ==================== */}
      <section className="relative py-14 @sm:py-20 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
        {palette.sacredHeader === 'bismillah' && (
          <p
            className="mb-3 text-2xl text-[var(--color-accent)]"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
        )}
        {palette.sacredHeader === 'cross' && (
          <p className="mb-3 text-xl text-[var(--color-accent)]">✞</p>
        )}

        <p className="text-[10px] @sm:text-[11px] uppercase tracking-[0.34em] text-[var(--color-muted)]">
          TOGETHER WITH OUR FAMILIES
        </p>

        {/* Stacked Cinzel Bride & Groom Layout Matching 01-ivory-nilame */}
        <div className="mt-7 space-y-2.5">
          <AnimeRevealText
            as="h1"
            text={config.hero.primaryName.toUpperCase()}
            className="font-serif-display text-2xl @md:text-5xl tracking-[0.1em] text-[var(--color-ink)] break-words"
          />
          <div className="py-0.5 font-script text-3xl text-[var(--color-accent)]">
            {config.hero.connector || '&'}
          </div>
          {config.hero.secondaryName && (
            <AnimeRevealText
              as="h2"
              text={config.hero.secondaryName.toUpperCase()}
              className="font-serif-display text-2xl @md:text-5xl tracking-[0.1em] text-[var(--color-ink)] break-words"
            />
          )}
        </div>

        <p className="mt-6 max-w-lg mx-auto text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)]">
          {config.hero.subtitle}
        </p>

        {/* Cultural Stage Frame (Poruwa / Church Car / Nikah Mihrab / Vineyard / Homecoming) */}
        <div className="mt-9 relative mx-auto max-w-md">
          <div
            className={`relative overflow-hidden border-2 border-[var(--color-accent)]/40 bg-[var(--color-surface)] p-2.5 shadow-xl ${
              themeId === 'ivory-noor'
                ? 'rounded-t-[180px] rounded-b-2xl'
                : 'rounded-t-full rounded-b-2xl'
            }`}
          >
            <div
              className={`overflow-hidden aspect-[4/5] relative ${
                themeId === 'ivory-noor'
                  ? 'rounded-t-[170px] rounded-b-xl'
                  : 'rounded-t-full rounded-b-xl'
              }`}
            >
              <img
                src={config.hero.backgroundImage}
                alt={`${config.hero.primaryName} & ${config.hero.secondaryName}`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

              {/* Cultural Crest Overlay at Foot of Arch */}
              <div className="absolute inset-x-4 bottom-4 text-white text-center">
                {themeId === 'church-arrival' && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-amber-200 mb-1">
                    ✞ Holy Matrimony Arrival
                  </p>
                )}
                {themeId === 'ivory-nilame' && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-amber-200 mb-1">
                    ✦ Sacred Kandyan Poruwa ✦
                  </p>
                )}
                {themeId === 'ivory-heart-homecoming' && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-rose-200 mb-1">
                    ♥ Homecoming Evening ♥
                  </p>
                )}
                {themeId === 'ivory-noor' && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-amber-200 mb-1">
                    ✦ Blessed Nikah &amp; Walima ✦
                  </p>
                )}
                <p className="text-xs font-medium tracking-wider">{config.hero.displayDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Countdown + "We are getting MARRIED" */}
        <div className="mt-12 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-8 shadow-sm">
          <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
            {[
              { v: cd.days, l: 'DAYS' },
              { v: cd.hours, l: 'HOURS' },
              { v: cd.minutes, l: 'MINUTES' },
              { v: cd.seconds, l: 'SECONDS' },
            ].map((item) => (
              <div key={item.l} className="text-center">
                <span className="block font-serif-display text-2xl @sm:text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </span>
                <span className="mt-1 block text-[9px] uppercase tracking-[0.22em] text-[var(--color-muted)]">
                  {item.l}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-6 font-script text-2xl text-[var(--color-accent)]">
            {themeId === 'ivory-heart-homecoming' ? 'Celebrating our' : 'We are getting'}
          </p>
          <p
            className="mt-1 text-xl @sm:text-2xl font-semibold uppercase tracking-[0.26em] text-[var(--color-ink)]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {themeId === 'ivory-heart-homecoming' ? 'HOMECOMING' : 'MARRIED'}
          </p>

          <div className="mt-6 pt-5 border-t border-[var(--color-border)]">
            <p className="italic font-serif-display text-lg text-[var(--color-accent)]">
              Dear {recipient},
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-[var(--color-muted)]">
              YOU ARE WARMLY INVITED TO CELEBRATE WITH US
            </p>
          </div>
        </div>
      </section>

      <AnimeFiligreeDivider className="mx-auto max-w-xs text-[var(--color-accent)]" />

      {/* ==================== SCENE 2: INTERACTIVE 3D FLIP-OPEN LOVE STORY BOOK ==================== */}
      {config.story.enabled && chapters.length > 0 && (
        <section className="py-12 px-5 @sm:px-8 max-w-xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.34em] text-[var(--color-accent)]">
            HOW IT BEGAN
          </p>
          <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl tracking-[0.12em]">
            OUR STORY
          </h2>
          <p className="mt-1 text-xs text-[var(--color-accent)]">✦</p>

          <div className="mt-6 flex justify-center" style={{ perspective: '1300px' }}>
            {!bookOpen ? (
              <motion.button
                type="button"
                whileHover={{ y: -4, rotateY: -8 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setBookOpen(true)}
                aria-label="Open our love story"
                className="relative w-64 @sm:w-72 aspect-[3/4] rounded-r-2xl rounded-l-md border border-[var(--color-accent)]/40 bg-[#FBF7EF] p-7 shadow-[12px_16px_32px_rgba(62,48,30,0.18)] flex flex-col items-center justify-between text-center cursor-pointer"
              >
                {/* Book Spine Crease */}
                <span className="pointer-events-none absolute inset-y-0 left-3.5 w-px bg-[var(--color-accent)]/35" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-muted)]">
                  CHAPTERS OF LOVE
                </span>
                <div className="my-auto space-y-2">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[var(--color-accent)]/45 bg-white/80 font-serif-display text-lg text-[var(--color-accent)]">
                    {config.footer.monogram ||
                      `${config.hero.primaryName.charAt(0)}&${config.hero.secondaryName.charAt(0)}`}
                  </div>
                  <p className="pt-2 font-serif-display text-xl tracking-[0.16em] text-[var(--color-ink)]">
                    OUR STORY
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-accent)]">
                  <BookOpen className="h-3.5 w-3.5" /> TAP THE BOOK TO OPEN
                </span>
              </motion.button>
            ) : (
              <motion.div
                initial={{ rotateY: 35, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.55 }}
                className="w-full max-w-md rounded-2xl border border-[var(--color-accent)]/40 bg-[#FFFDF9] p-6 @sm:p-7 shadow-2xl text-center"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[var(--color-muted)] pb-3 border-b border-[var(--color-border)]">
                  <span>
                    Page {pageIdx + 1} of {chapters.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBookOpen(false)}
                    className="text-[var(--color-accent)] font-semibold hover:underline cursor-pointer"
                  >
                    Close Book
                  </button>
                </div>

                {chapters[pageIdx]?.image && (
                  <div className="mt-4 overflow-hidden rounded-xl aspect-[16/10] border border-[var(--color-border)]">
                    <img
                      src={chapters[pageIdx].image}
                      alt={chapters[pageIdx].imageAlt || chapters[pageIdx].title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
                  {chapters[pageIdx]?.year}
                </p>
                <h3 className="mt-1 font-serif-display text-xl text-[var(--color-ink)]">
                  {chapters[pageIdx]?.title}
                </h3>
                <p className="mt-2.5 text-xs @sm:text-sm leading-relaxed text-[var(--color-muted)]">
                  {chapters[pageIdx]?.description}
                </p>

                {chapters.length > 1 && (
                  <div className="mt-5 flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
                    <button
                      type="button"
                      disabled={pageIdx === 0}
                      onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </button>
                    <button
                      type="button"
                      disabled={pageIdx === chapters.length - 1}
                      onClick={() => setPageIdx((p) => Math.min(chapters.length - 1, p + 1))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                    >
                      Next Page <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* ==================== SCENE 3: THE CELEBRATION SCHEDULE ==================== */}
      {config.schedule.enabled && (
        <section className="py-12 px-5 @sm:px-8 max-w-2xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-muted)]">
            {config.hero.displayDate.toUpperCase()}
          </p>
          <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl tracking-[0.12em]">
            THE CELEBRATION
          </h2>
          <p className="mt-1 text-xs text-[var(--color-accent)]">✦</p>

          <div className="mt-7 space-y-4">
            {config.schedule.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 @sm:p-6 shadow-xs text-center"
              >
                <span className="inline-block rounded-full bg-[var(--color-accent-soft)] px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--color-accent)]">
                  {item.time}
                </span>
                <h3 className="mt-3 font-serif-display text-lg @sm:text-xl uppercase tracking-[0.1em]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--color-accent)]">
                  {item.location}
                </p>
                <p className="mt-2 text-xs @sm:text-sm text-[var(--color-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7">
            <SaveOurDatePill config={config} />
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
