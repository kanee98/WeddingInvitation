import { motion } from 'framer-motion';
import type { EventConfig } from '../types/event';

interface StorySectionProps {
  config: EventConfig;
}

export function StorySection({ config }: StorySectionProps) {
  if (!config.story.enabled) return null;

  return (
    <section id="story" className="py-24 sm:py-32 px-6">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-[var(--color-accent)]">
            {config.story.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
            {config.story.title}
          </h2>
          <div className="mx-auto mt-5 h-px w-16 bg-[var(--color-accent)]/50" />
          <p className="mt-5 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
            {config.story.lead}
          </p>
        </motion.div>

        {/* Alternating Editorial Chapters */}
        <div className="mt-16 sm:mt-24 space-y-20 sm:space-y-28">
          {config.story.chapters.map((chapter, index) => {
            const isReversed = index % 2 === 1;
            return (
              <motion.article
                key={chapter.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                {/* Framed Image */}
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}`}>
                  <div className="relative p-3 sm:p-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.2)]">
                    <div className="overflow-hidden rounded-xl aspect-[4/3]">
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                {/* Narrative */}
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1 lg:pr-6' : 'lg:pl-6'}`}>
                  <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-4 py-1 text-[11px] tracking-[0.22em] uppercase text-[var(--color-accent)]">
                    {chapter.year}
                  </span>
                  <h3 className="mt-5 font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)] leading-snug">
                    {chapter.title}
                  </h3>
                  <p className="mt-4 text-sm sm:text-base leading-8 text-[var(--color-muted)]">
                    {chapter.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

