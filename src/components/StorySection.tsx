import { motion } from 'framer-motion';
import type { EventConfig } from '../types/event';
import { BotanicalDivider } from './Ornament';

interface StorySectionProps {
  config: EventConfig;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export function StorySection({ config }: StorySectionProps) {
  if (!config.story.enabled || config.story.chapters.length === 0) return null;

  return (
    <section id="story" className="py-24 sm:py-36 px-6 paper-grain">
      <div className="mx-auto max-w-5xl">
        {/* Stationery Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
            {config.story.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-6xl font-light text-[var(--color-ink)] leading-tight">
            {config.story.title}
          </h2>
          <BotanicalDivider className="my-6" />
          <p className="font-serif-display italic text-lg sm:text-2xl font-light leading-relaxed text-[var(--color-muted)]">
            {config.story.lead}
          </p>
        </motion.div>

        {/* Alternating Cathedral-Arch & Museum-Mat Chapters */}
        <div className="mt-20 sm:mt-28 space-y-24 sm:space-y-32">
          {config.story.chapters.map((chapter, index) => {
            const isReversed = index % 2 === 1;
            const isArch = index % 2 === 0;
            return (
              <motion.article
                key={chapter.id}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                {/* Fine-Art Framed Photograph */}
                <div className={`lg:col-span-5 ${isReversed ? 'lg:order-2' : ''}`}>
                  <div
                    className={`suite-photo-frame mx-auto max-w-sm p-3.5 sm:p-4 border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_25px_65px_-28px_rgba(0,0,0,0.24)] ${
                      isArch ? 'rounded-t-[999px] rounded-b-2xl' : 'rounded-2xl'
                    }`}
                  >
                    <div
                      className={`suite-photo-frame overflow-hidden aspect-[4/5] ${
                        isArch ? 'rounded-t-[999px] rounded-b-xl' : 'rounded-xl'
                      }`}
                    >
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-1000 ease-out hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                {/* Editorial Chapter Prose */}
                <div
                  className={`lg:col-span-7 text-center lg:text-left ${
                    isReversed ? 'lg:order-1 lg:pr-6' : 'lg:pl-6'
                  }`}
                >
                  <div className="inline-flex items-center gap-3 text-[11px] tracking-[0.28em] uppercase text-[var(--color-accent)]">
                    <span className="font-serif-display italic text-base">
                      {ROMAN[index] ?? index + 1}.
                    </span>
                    <span className="h-px w-6 bg-[var(--color-accent)]/50" />
                    <span>{chapter.year}</span>
                  </div>
                  <h3 className="mt-4 font-serif-display text-3xl sm:text-5xl font-light text-[var(--color-ink)] leading-tight">
                    {chapter.title}
                  </h3>
                  <p className="mt-5 text-sm sm:text-base leading-8 text-[var(--color-muted)]">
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
