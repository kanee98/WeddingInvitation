import { motion } from 'framer-motion';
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
import type { EventConfig, ScheduleIcon } from '../types/event';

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
  if (!config.schedule.enabled) return null;

  return (
    <section
      id="schedule"
      className="py-24 sm:py-32 px-6 bg-[var(--color-surface-alt)]/55 border-y border-[var(--color-border)]"
    >
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-[var(--color-accent)]">
            {config.schedule.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
            {config.schedule.title}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--color-muted)]">
            {config.schedule.subtitle}
          </p>
          <p className="mt-3 text-xs tracking-[0.22em] uppercase text-[var(--color-ink)]/70">
            {config.hero.displayDate} · {config.hero.displayTime}
          </p>
        </motion.div>

        {/* Vertical Timeline */}
        <div className="relative mt-16">
          {/* Spine line */}
          <div className="absolute left-6 sm:left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-[var(--color-border)]" />

          <div className="space-y-10">
            {config.schedule.items.map((item, idx) => {
              const Icon = getScheduleIcon(item.icon);
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                  className="relative grid grid-cols-1 sm:grid-cols-2 items-center"
                >
                  {/* Medallion Node */}
                  <div className="absolute left-6 sm:left-1/2 -translate-x-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-surface)] text-[var(--color-accent)] shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>

                  {/* Card */}
                  <div
                    className={`pl-16 sm:pl-0 ${
                      isLeft
                        ? 'sm:col-start-1 sm:pr-12 sm:text-right'
                        : 'sm:col-start-2 sm:pl-12 sm:text-left'
                    }`}
                  >
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm transition-shadow hover:shadow-md">
                      <span className="inline-block text-xs font-semibold tracking-[0.22em] uppercase text-[var(--color-accent)]">
                        {item.time}
                      </span>
                      <h3 className="mt-1.5 font-serif-display text-2xl font-medium text-[var(--color-ink)]">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-1.5 inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] ${
                          isLeft ? 'sm:flex-row-reverse' : ''
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 text-[var(--color-accent)] shrink-0" />
                        <span>{item.location}</span>
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

