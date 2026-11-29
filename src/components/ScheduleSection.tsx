import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Cake,
  Camera,
  Heart,
  MapPin,
  Music,
  Sparkles,
  Utensils,
  Wine,
} from 'lucide-react';
import { resolveThemeArtwork, THEME_CARD_TEXTURES } from '../config/themeArtworks';
import type { EventConfig, ScheduleIcon } from '../types/event';
import { BotanicalDivider } from './Ornament';

interface ScheduleSectionProps {
  config: EventConfig;
}

function getScheduleIcon(icon: ScheduleIcon) {
  switch (icon) {
    case 'ceremony':
      return Heart;
    case 'cocktail':
    case 'toast':
      return Wine;
    case 'dinner':
      return Utensils;
    case 'music':
      return Music;
    case 'cake':
      return Cake;
    case 'camera':
      return Camera;
    case 'sparkle':
    default:
      return Sparkles;
  }
}

export function ScheduleSection({ config }: ScheduleSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  const artwork = resolveThemeArtwork(config);

  if (!config.schedule.enabled || config.schedule.items.length === 0) return null;

  return (
    <section
      id="schedule"
      className="py-24 sm:py-36 px-4 sm:px-6 bg-[var(--color-surface-alt)]/55 border-y border-[var(--color-border)] paper-grain"
    >
      <div
        className="relative mx-auto max-w-4xl stationery-card rounded-3xl px-6 py-16 sm:px-14 sm:py-22 overflow-hidden"
        style={
          !artwork.isMuhurtham && artwork.scheduleTextureUrl
            ? {
                backgroundImage: `url(${artwork.scheduleTextureUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {!artwork.isMuhurtham && artwork.scheduleTextureUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: artwork.isDarkSurface
                ? 'rgba(10, 12, 16, 0.56)'
                : 'rgba(255, 252, 246, 0.82)',
            }}
          />
        )}

        {/* Muhurtham Mandapam Panoramic Illustrated Header Scene */}
        {artwork.isMuhurtham && (
          <div className="relative -mx-6 -mt-16 sm:-mx-14 sm:-mt-22 mb-12 h-64 sm:h-80 overflow-hidden">
            <img
              src={THEME_CARD_TEXTURES.muhurthamMandapam}
              alt="Sacred Outdoor Wedding Mandapam"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, var(--color-surface) 4%, color-mix(in srgb, var(--color-surface) 45%, transparent) 38%, transparent 82%)',
              }}
            />
          </div>
        )}

        {artwork.showFlankingLamps && (
          <>
            <img
              src={THEME_CARD_TEXTURES.muhurthamVilakku}
              alt=""
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute bottom-3 left-3 w-16 opacity-90 drop-shadow-md select-none z-10"
            />
            <img
              src={THEME_CARD_TEXTURES.muhurthamVilakku}
              alt=""
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute bottom-3 right-3 w-16 opacity-90 -scale-x-100 drop-shadow-md select-none z-10"
            />
          </>
        )}

        <div className="relative z-10">
        {/* Letterpress Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-xl mx-auto"
        >
          <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
            {config.schedule.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-6xl font-light text-[var(--color-ink)]">
            {config.schedule.title}
          </h2>
          <BotanicalDivider className="my-5" />
          <p className="font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)]">
            {config.schedule.subtitle}
          </p>
          <p className="mt-3 text-[11px] tracking-[0.26em] uppercase text-[var(--color-ink)]/75">
            {config.hero.displayDate} · {config.hero.displayTime}
          </p>
        </motion.div>

        {/* Scroll-Drawn Golden Spine Timeline */}
        <div ref={timelineRef} className="relative mt-16 sm:mt-20">
          {/* Base hairline */}
          <div className="absolute left-6 sm:left-1/2 top-3 bottom-3 w-px -translate-x-1/2 bg-[var(--color-border)]" />
          {/* Animated gold fill line */}
          <motion.div
            style={{ height: lineHeight }}
            className="absolute left-6 sm:left-1/2 top-3 w-px -translate-x-1/2 bg-[var(--color-accent)] origin-top"
          />

          <div className="space-y-12 sm:space-y-14">
            {config.schedule.items.map((item, idx) => {
              const Icon = getScheduleIcon(item.icon);
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.75, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="relative grid grid-cols-1 sm:grid-cols-2 items-center"
                >
                  {/* Embossed Icon Medallion */}
                  <div className="absolute left-6 sm:left-1/2 -translate-x-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-accent)]/45 bg-[var(--color-surface)] text-[var(--color-accent)] shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Event Entry */}
                  <div
                    className={`pl-16 sm:pl-0 ${
                      isLeft
                        ? 'sm:col-start-1 sm:pr-12 sm:text-right'
                        : 'sm:col-start-2 sm:pl-12 sm:text-left'
                    }`}
                  >
                    <span className="inline-block text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--color-accent)]">
                      {item.time}
                    </span>
                    <h3 className="mt-1 font-serif-display text-2xl sm:text-3xl font-light text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-1 inline-flex items-center gap-1.5 text-xs tracking-wide text-[var(--color-muted)] ${
                        isLeft ? 'sm:flex-row-reverse' : ''
                      }`}
                    >
                      <MapPin className="h-3 w-3 text-[var(--color-accent)] shrink-0" />
                      <span>{item.location}</span>
                    </p>
                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--color-muted)]">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
